"""Application safety state and projections over the unchanged pure engine."""
from dataclasses import asdict
from decimal import Decimal

from activities import confirmations, decimal_text, entity, locate, pages, record
from domain.analytics import continuity, summarize
from domain.engine import recommend
from domain.records import Activity, History, ProfileFacts, local_day
from domain.safety import Alarm, GapAnswer, GapReply
from errors import Failure, invalid
from guidance_models import AlarmCheck, AlarmClosure, Dashboard, DiscomfortCheck, GapCheck
from messages import PRECAUTIONS, REASONS
from personal import read

TYPES = {"walk": "caminata", "light_jog": "trote suave",
         "calisthenics": "calistenia", "tai_chi": "tai-chi"}
NOTICE = ("El cierre se basa en tus declaraciones y no constituye una autorización médica. "
          "Si hay una señal de alarma actual o grave, busca atención urgente.")
MAX_OUTPUT = 2 * 1024 * 1024


def budget(request):
    context = request.scope.get("aws.context")

    def reserve():
        if context and context.get_remaining_time_in_millis() <= 1000:
            raise Failure("unavailable")
    return reserve


def snapshot(store, owner, instant, reserve):
    for _ in range(2):
        reserve()
        user = read(store, owner)
        day = local_day(instant, user["timezone"])
        rows = pages(store, owner, None, day.isoformat() + "#~", reserve=reserve)
        reserve()
        if read(store, owner)["state_version"] == user["state_version"]:
            if len({r["activity_id"] for r in rows}) != len(rows):
                raise Failure("unavailable")
            return user, rows, day
    raise Failure("stale_state")


def evaluate(user, rows, day, demo=False):
    history = History(user["user_id"], tuple(entity(row) for row in rows), demo)
    profile = ProfileFacts(user["age"], tuple(Activity(t) for t in user["preferred_activities"]),
                           user["timezone"])
    answers = tuple(a for row in rows for a in confirmations(row, day, demo))
    gap = None
    try:
        alarm = Alarm(user["alarm"]["signal"]) if "alarm" in user else None
        if "gap" in user and user["gap"]["day"] == day.isoformat():
            gap = GapAnswer(history, day, GapReply(user["gap"]["reply"]))
    except (KeyError, TypeError, ValueError):
        raise Failure("unavailable") from None
    return history, recommend(profile, history, day, answers=answers, alarm=alarm, gap=gap)


def confirm(old, command, day):
    confirmations(old, day)
    if old["activity_date"] > day.isoformat() or old.get("discomfort", "none") == "none":
        raise invalid("/activity_id", "not_applicable")
    dates = old.get("confirmations", {})
    current = dates.get(day.isoformat())
    if command.replace_today:
        if not current:
            raise Failure("answer_conflict")
    elif current and set(current) != {command.reply}:
        raise Failure("answer_conflict")
    merged = dates | {day.isoformat(): [command.reply]}
    # Merge first, so moving two calendar days back retains both later dates.
    return old | {"confirmations": dict(sorted(merged.items())[-3:])}


def episode(user, command, day, rows, demo=False):
    """Change only the request-local candidate. CAS publishes or discards it."""
    if isinstance(command, AlarmCheck):
        order = ["prior", "current", "severe"]
        previous = user.get("alarm")
        if not previous or order.index(command.signal) >= order.index(previous["signal"]):
            user["alarm"] = dict(signal=command.signal, reported_at=user["updated_at"])
        user.pop("closed_on", None)
    elif isinstance(command, AlarmClosure):
        if not user.pop("alarm", None):
            raise Failure("alarm_not_active")
        user["closed_on"] = day.isoformat()
        evaluate(user, rows, day, demo)
        return "alarm_closed"
    elif isinstance(command, GapCheck):
        user.pop("gap", None)
        _, decision = evaluate(user, rows, day, demo)
        if "gap" not in decision.gates.restrictions:
            raise invalid("/reply", "not_applicable")
        user["gap"] = dict(day=day.isoformat(), reply=command.reply)
    else:
        raise Failure()
    return "saved"


def check_in(store, write, command, reserve):
    def change(user):
        day = local_day(write.instant, user["timezone"])
        if day.isoformat() != command.reference_date:
            raise Failure("date_changed")
        changes = ()
        outcome = "saved"
        if isinstance(command, DiscomfortCheck):
            if not command.activity_id.startswith("a"):
                raise invalid("/activity_id")
            old = locate(store, write.owner, command.activity_id,
                         command.original_date, command.revision)
            new = confirm(old, command, day) | {"updated_at": user["updated_at"]}
            changes = store.confirmation_change(old, new)
        else:
            rows = ()
            if isinstance(command, (GapCheck, AlarmClosure)):
                if isinstance(command, AlarmClosure) and "alarm" not in user:
                    raise Failure("alarm_not_active")
                current, rows, _ = snapshot(store, write.owner, write.instant, reserve)
                if current["state_version"] != write.expected:
                    raise Failure("stale_state")
            outcome = episode(user, command, day, rows)
        reserve()
        return 200, dict(reference_date=day.isoformat(), outcome=outcome), changes

    return write.apply(store, command.data(), change)


def question(code, details):
    if code == "break_or_missing_logs":
        return dict(kind="gap", text="¿Hiciste una pausa o faltan registros?")
    record = details[code.removeprefix("check:")]
    original = record["entry"]["activity_date"]
    return {k: v for k, v in record.items() if k != "entry"} | dict(
        kind="discomfort", original_date=original, text=f"¿Cómo siguen las molestias del {original}?")


def guidance(decision, details, closed):
    factors = dict(decision.factors)
    precautions = list(decision.gates.precautions)
    restrictions = list(decision.gates.restrictions)
    text = REASONS[decision.reason].format(tipo=TYPES.get(decision.activity), **factors)
    focus = decision.focus
    extra = {}
    if decision.activity:
        extra["activity"] = decision.activity.value
        if closed:
            focus = "gentle"
            restrictions.append("post_closure_today")
            if "no_progression" not in precautions:
                precautions.append("no_progression")
        elif decision.historical_minutes is not None:
            value = decision.historical_minutes
            extra.update(historical_minutes=decimal_text(Decimal(value.numerator) / value.denominator),
                         minutes=decision.minutes)
            text += f" Referencia histórica: {decision.minutes} min."
    return dict(kind=decision.kind, reference_date=decision.reference.isoformat(),
                target_date=decision.target.isoformat(), engine_version=decision.engine_version,
                config_version=decision.config_version, focus=focus, reason=decision.reason,
                explanation=text, factors=factors, restrictions=restrictions,
                questions=[question(q, details) for q in decision.gates.questions],
                precautions=[dict(code=c, text=PRECAUTIONS[c]) for c in precautions], **extra)


def totals(value):
    fields = asdict(value)
    if fields["km"] is None:
        del fields["km"]
    else:
        fields["km"] = decimal_text(fields["km"])
    return fields


def project(user, rows, day, demo=False):
    history, decision = evaluate(user, rows, day, demo)
    timeline = summarize(history, day)
    trailing, longest = continuity(timeline)
    details = {row["activity_id"]: record(row, day) for row in rows}
    days = [dict(date=d.day.isoformat(), state=d.state, sessions=d.sessions, rests=d.rests,
                 entries=[details[e.id] for e in d.entries]) for d in timeline.days]
    data = dict(days=days, total=totals(timeline.total),
                by_type={k.value: totals(v) for k, v in timeline.by_type},
                active_days=timeline.count("active"), rest_days=timeline.count("rest"),
                unknown_days=timeline.count("unknown"), rest_entries=timeline.rest_entries,
                types=sorted(t.value for t in timeline.types), trailing_run=trailing, longest_run=longest)
    state = "inactive"
    if "alarm" in user:
        state = "active"
    elif user.get("closed_on") == day.isoformat():
        state = "closed_today"
    notice = {"alarm_notice": NOTICE} if state != "inactive" else {}
    dashboard = Dashboard(state_version=user["state_version"], timezone=user["timezone"],
                          reference_date=day.isoformat(), timeline=data, alarm_state=state,
                          recommendation=guidance(decision, details, state == "closed_today"), **notice)
    if len(dashboard.model_dump_json(exclude_none=True).encode()) > MAX_OUTPUT:
        raise Failure("unavailable")
    return dashboard
