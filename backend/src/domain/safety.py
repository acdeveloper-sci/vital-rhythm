"""Pre-ranking decisions. No score or weight can override a hold."""

from dataclasses import dataclass
from datetime import date
from enum import StrEnum

from .analytics import HistoryFacts
from .parameters import Config
from .records import Confirmation, Discomfort, History, Reply, Session, require


class Alarm(StrEnum):
    PRIOR = "prior"
    CURRENT = "current"
    SEVERE = "severe"


class GapReply(StrEnum):
    RETURN = "return"
    MISSING = "missing_logs"


@dataclass(frozen=True)
class GapAnswer:
    snapshot: History
    day: date
    reply: GapReply

    def __post_init__(self):
        require(type(self.snapshot) is History and type(self.day) is date
                and type(self.reply) is GapReply, "gap_answer")


@dataclass(frozen=True)
class Gates:
    stop: str | None
    restrictions: tuple[str, ...]
    questions: tuple[str, ...]
    precautions: tuple[str, ...]


def _mild_status(record: Session, history: History, day: date,
                 answers: tuple[Confirmation, ...]) -> str:
    valid = [a for a in answers if a.owner == history.owner and a.demo == history.demo
             and a.record_id == record.id and a.revision == record.revision
             and record.day <= a.confirmed_on <= day]
    if not valid:
        return "unanswered"
    latest = max(a.confirmed_on for a in valid)
    replies = {a.reply for a in valid if a.confirmed_on == latest}
    if len(replies) > 1:
        return "conflict"
    reply, = replies
    if reply == Reply.RESOLVED:
        return "resolved_today" if latest == day else "resolved"
    return reply.value


def assess(history: History, f: HistoryFacts, config: Config,
           answers: tuple[Confirmation, ...] = (), alarm: Alarm | None = None,
           gap: GapAnswer | None = None) -> Gates:
    require(alarm is None or type(alarm) is Alarm, "alarm")
    require(gap is None or type(gap) is GapAnswer, "gap")
    require(type(answers) is tuple and all(type(a) is Confirmation for a in answers), "answers")
    stops: list[str] = []
    questions: list[str] = []
    precautions: list[str] = []
    limits: list[str] = []
    if alarm:
        stops.append("alarm")
        precautions.append("attention" if alarm == Alarm.PRIOR else "urgent_attention")
    if any(s.discomfort in (Discomfort.MODERATE, Discomfort.SEVERE) for s in f.reports):
        stops.append("discomfort_hold")
        precautions.append("professional_review")

    mild = [s for s in f.reports if s.discomfort == Discomfort.MILD]
    statuses = [(s, _mild_status(s, history, f.reference, answers)) for s in mild]
    if any(status == "conflict" for _, status in statuses):
        stops.append("conflict")
        precautions.append("review_conflicting_reports")
    priority = {"increased": 0, "conflict": 1, "present": 2, "unanswered": 3}
    pending = [(priority[state], -s.day.toordinal(), s.id) for s, state in statuses
               if state in priority]
    if pending:
        stops.append("mild_check")
        questions.extend("check:" + key for _, _, key in sorted(pending))
        if any(state == "increased" for _, state in statuses):
            precautions.append("professional_review")
    if any(state == "resolved_today" for _, state in statuses):
        limits.append("resolved_today")

    if (len(f.history.sessions) < config.min_history_sessions
            or len(f.history.dates) < config.min_history_active_days):
        stops.append("insufficient_history")
    if f.last_active and (f.reference - f.last_active).days >= config.inactivity_gap_days:
        if gap and gap.day == f.reference and gap.snapshot == history:
            stops.append(gap.reply.value)
            precautions.append("gradual_return" if gap.reply == GapReply.RETURN else "update_logs")
        else:
            stops.append("gap")
            questions.append("break_or_missing_logs")
    if f.intense >= config.high_effort_session_threshold:
        stops.append("rest")
    if f.intense:
        limits.append("recent_intense")
    if limits:
        precautions.append("no_progression")
    return Gates(stops[0] if stops else None, tuple(stops + limits),
                 tuple(questions), tuple(dict.fromkeys(precautions)))
