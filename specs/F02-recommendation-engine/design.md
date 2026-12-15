# F02 — Deterministic next-day guidance design

[Requirements](requirements.md) · [Task and evidence ledger](tasks.md) · [Shared boundary](../README.md#domain-boundary)

PO approved this design on 2026-12-13 with the decisions in requirements.md.

## Contract

`recommend(profile, snapshot, D, reports, answers, config) → Decision or validation error`. Use [F01](../F01-activity-logging/design.md) and [F03](../F03-activity-history/design.md) for one context. Target D+1 calendar day. Read no system clock, remote state or random source. Do not require medical history. Reports represent only explicitly communicated alarm signals, including whether current or severe. No symptom catalogue or inference from effort, age, distance or gaps.

## F02-R01 — Parameter catalogue

Agreed initial values from AI-DEC-001–003 and 006, model §2.4 and §2.8. Approved catalogue version 1, separate from engine revision. Each row inherits that origin and version. W is a ranking calibration candidate only. A is an analysis setting requiring explicit review. S is protected and requires explicit safety review. No automatic tuning. These are heuristics, not physiological limits.

| Identifier | Default | Unit and domain | Class | Purpose and rationale |
|---|---:|---|---|---|
| alternation_weight | 0.35 | fraction [0,1] | W | Give temporal alternation the strongest individual influence |
| diversity_weight | 0.25 | fraction [0,1] | W | Counter weekly concentration |
| preference_weight | 0.25 | fraction [0,1] | W | Preserve expressed choices |
| historical_affinity_weight | 0.15 | fraction [0,1] | W | Temper novelty with familiarity |
| recent_window_days | 3 | positive integer days | S | Inspect immediate effort and discomfort |
| diversity_window_days | 7 | positive integer days | A | Compare weekly distribution |
| history_window_days | 14 | positive integer days | S | Bound evidence, affinity and reference samples |
| alternation_saturation_days | 4 | positive days | A | Cap elapsed-time advantage |
| min_duration_sessions | 3 | positive integer sessions | S | Avoid a reference from isolated samples |
| score_tie_margin | 0.05 | fraction [0,1] | A | Treat close scores as equivalent |
| preferred_score | 1 | fraction [0,1] | A | Reward declared preference |
| nonpreferred_known_score | 0.5 | fraction [0,1] | A | Keep familiar alternatives eligible |
| min_history_sessions | 3 | positive integer sessions | S | Require repeated evidence |
| min_history_active_days | 2 | positive integer days | S | Require distributed evidence |
| inactivity_gap_days | 7 | positive integer days | S | Ask about an interruption in records |
| high_effort_session_threshold | 2 | positive integer sessions | S | Recognize accumulated effort |

Approved E4 validation requires complete finite typed values, exact unit weight sum, recent ≤ diversity ≤ history windows, minimum active days ≤ history days, and preferred score ≥ nonpreferred score. Reject unknown fields, booleans, missing metadata and unversioned changes. Use immutable configurations and identify each experimental variant separately. Never fall back silently to defaults.

## F02-R02–R04 — Gates before scoring

Evaluate all applicable flags, then use E2 for a single primary result. Keep secondary restrictions even when a stronger gate wins. All early exits below omit exercise, minutes and ranking. Return a caution result with a reason or question unless explicitly selecting rest.

1. **HC02.** Any reported alarm stops exercise suggestions. Include appropriate attention, urgent for severe or current reports. Reported resolution never grants clearance. Do not diagnose.
2. **HC01, HC07.** Unresolved moderate or severe discomfort stops exercise and calls for professional assessment where appropriate. E1 retains this hold after self-reported resolution throughout the MVP. Missing, conflicting or out-of-scope confirmations cannot establish recovery. A contradictory signal cannot cancel a stronger restriction.
3. **HC03.** For each recent mild record request current state before exercise. Accept only resolved, still present or increased, with no reply treated as unanswered. Under E1 a valid resolved reply clears that mild item only. Persistent or increased means caution, with increased flagged for review. Keep all unresolved records in scope, even beyond the display window under E1. Order outstanding questions by severity, newest date, stable ID. A deleted item is no longer a record. A stale answer cannot resolve its replacement. The caller owns retention and must bind any stored answer to its owner and relevant record. No storage design here.
4. **HC05.** Use physical session count and distinct active dates in the history window. If either minimum fails, give general guidance acknowledging limited evidence. If also interrupted, include the question below. No previous physical date implies no gap estimate.
5. **Gap.** Compute D minus last physical date, ignoring later rest. At or above the gap threshold, ask whether the person paused or omitted records. A confirmed return gets gradual guidance. Missing logs invite correction and recomputation. No answer leaves uncertainty. No automatic minutes.
6. **HC04.** Count intense sessions separately in the immediate window. At threshold E2 selects rest with recovery focus before ranking. Never schedule periodic rest. One recent intense session permits ranking only without increased demand, intensity or duration. Rest never competes for points.

E1 supersedes daily expiry. Only matching context, ID and revision with record date ≤ confirmation date ≤ D can resolve a mild item. Carry that resolution forward on rollover. Only same-day resolution triggers the E2 gentle and no-duration precaution. New reports are independent. An alarm remains primary even with incomplete answers.

For each mild item, filter first, then find the maximum valid confirmation date. No valid answer means unanswered. Compare distinct replies only on that date. Identical duplicates agree. Different replies conflict even when one says resolved. An explicit validated replacement must remove the superseded reply from the effective input before evaluation. Never infer replacement from tuple order. The future persistence layer must prevent reuse of deleted record identities so old confirmations cannot reactivate against new records.

## F02-R05–R06 — Exact selection

**HC06.** Take each distinct previously performed physical type through D, subject to restrictions. A never-performed favourite cannot enter ranking or get personal minutes. Count all physical sessions in each denominator, including repeated same-day sessions. No candidates means general guidance.

For candidate a, let d be calendar days from its last performance to D. Let n7 and n14 be counts of a in the diversity and history windows, N7 the total weekly physical sessions and M14 the largest fortnightly count across physical types. The numeric suffixes denote default windows.

| Criterion | Value | Availability |
|---|---|---|
| A | min(d / alternation_saturation_days, 1) | Known last date |
| Dv | 1 − n7 / N7 | N7 > 0 |
| P | preferred_score if preferred, otherwise nonpreferred_known_score | Known type and valid preferences |
| H | n14 / M14 | M14 > 0 |

All criteria lie in [0,1]. With all present, **S = 0.35 A + 0.25 Dv + 0.25 P + 0.15 H** at defaults. Otherwise divide the sum of available weighted terms by the sum of their weights. Omit unavailable terms, keep observed zeros. No positive available weight means no score. No scorable candidate means general guidance. Missing-denominator unit cases exercise the scorer separately from evidence gates.

Worked unit vector — two walks at D−1, one tai chi at D, only walking preferred. Walking gives (1/4, 1/3, 1, 1) and S = 137/240. Tai chi gives (0, 2/3, 1/2, 1/2) and S = 11/30. With Dv unavailable the walk vector gives (0.0875 + 0.25 + 0.15) / 0.75 = 0.65.

Form a single set with max(S) − S ≤ score_tie_margin, without rounding or chaining comparisons. Choose higher preference, more elapsed days (uncapped), higher historical affinity, then ascending stable ID. Skip an unavailable tie key across the set. If a full internal order is needed, remove the winner and repeat. No randomness or rotation.

## F02-R07 — Duration

For the selected type only, take sessions within the history window with gentle or normal effort and explicitly no discomfort. Require min_duration_sessions after filtering. Sort minutes, take the central value or mean of the central pair. Keep exact minutes internally and round only the displayed reference to nearest minute (E4 specifies half-up). Omit for any active restriction or insufficient evidence. This describes past activity without progression, reduction factors or prescribed intensity.

## F02-R08 — Decision

Return kind (activity, rest, caution), optional type and minutes, focus, determining facts, active restrictions, requested clarification, deterministic justification and precautions, D, target, engine and configuration versions. Use stable reason codes with factual arguments. Keep numeric scores and weights internal. No fabricated measurements, diagnoses or assurances of safety. Approved focus order is recovery for a hold or rest, gentle for return or recent effort or resolved mild discomfort, variety if the winner differs from all types on the latest physical day, habitual otherwise. For insufficient evidence use gentle general guidance without a specific exercise. Explanations must name the decisive gate or actual ranking evidence including the winning tie key when applicable.

## F02-R09 — Approved experiment protocol

Freeze the initial configuration. For each scenario run 30 daily evaluations starting at D with a 14-day seed, one 20-minute normal session without discomfort per seed date. Use a balanced repeating walk, tai chi, calisthenics, light jog sequence starting D−13 and a repetitive walk-only sequence. Use walk and tai chi as preferences. Continue each input sequence independently of the result. Also run a separate no-new-records branch for each seed. Evaluate before appending any next-day entry. Never treat a suggestion as an observation.

Record daily inputs, gates, result kind, type, minutes and reasons. Report counts per type and non-activity kind, adjacent identical activity pairs and longest runs. Flag exact repeated activity blocks of lengths 1–7 occurring at least three times consecutively for inspection, breaking runs at non-activity results. These flags are descriptive. Review continuity and unexplained changes against the facts. Replay identical inputs and compare every decision. Include the three demo scenarios and safety variants as a separate regression set.

On the same 120 frozen daily snapshots, multiply one baseline weight at a time by 0.9 or 1.1 and divide all four by their new sum. Leave gates and histories fixed. For each of eight variants report changed (kind, type, visible minutes) tuples divided by 120, transition counts and any safety violations, separately replaying the safety set. Require exact replay, zero safety violations and unchanged gate decisions across weight variants. Submit results for review without arbitrary diversity or sensitivity targets, automatic calibration or clinical claims.

## Test cases

Use synthetic inputs and the linked acceptance criteria as pass conditions.

| Case | Criterion | Exercise |
|---|---|---|
| F02-TC01 | F02-R01-AC01 | Check each default against the design. Replay with the same immutable version and compare. |
| F02-TC02 | F02-R01-AC02 | Try missing version, missing value, negative or nonfinite weight, sum 0.99, zero or fractional window, margin above one and a calibration attempt on the effort threshold. |
| F02-TC03 | F02-R02-AC01 | Cross each level with intense effort and recent mild reports. Check urgent flag for current or severe alarm, appropriate attention for prior alarm, professional review for moderate/severe and no clearance by self-report. |
| F02-TC04 | F02-R02-AC02 | Permute present then resolved, resolved then present or increased, same-day conflicts and duplicates. Verify rollover, independent reports, no answer, edits and deletion. Mix valid history with future, premature, foreign owner or demo context, wrong ID and stale revision replies. |
| F02-TC05 | F02-R03-AC01 | Place intense sessions at −3 and −2, then move −3 to D. Repeat with both on D. Add an alarm and confirm higher precedence. |
| F02-TC06 | F02-R03-AC02 | Try 2 on two dates, 3 on one date and 3 on two recent dates. Rest does not help. Last case passes absent other gates. |
| F02-TC07 | F02-R04-AC01 | Repeat with rest on D. For missing logs invite updates, add a valid session on D and recompute. Apply that the gap clears. |
| F02-TC08 | F02-R04-AC02 | Check zero sessions, then a rest, then one walk at D−8. Overlay unresolved discomfort to check precedence. |
| F02-TC09 | F02-R05-AC01 | Use three recent walks across two dates plus tai chi at −15 and preferred unseen jogging. Tai chi has A=1, D=1 and H=0. Test empty candidates separately. |
| F02-TC10 | F02-R05-AC02 | Use the worked vector in design. Unit-test zero weekly or fortnightly denominators, saturation at 4 and beyond, and no usable weight. No artificial winner. |
| F02-TC11 | F02-R06-AC01 | Exercise synthetic scores 0.80, 0.75, 0.70 and 0.749999. Only the first two qualify. Isolate each key including two saturated ages and unavailable affinity. Reverse and shuffle inputs. |
| F02-TC12 | F02-R07-AC01 | Use 20, 25, 30, 30, 50 then 20, 25, 30, 50. Expect 30 then 27.5 displayed as 28 under E4. Exclude other types, −14, intense and any discomfort. |
| F02-TC13 | F02-R07-AC02 | Compare 2 versus 3 eligible samples. With 3 add recent intense effort, a return or a safety hold separately. Verify absent duration. |
| F02-TC14 | F02-R08-AC01 | Run 100 permutations with fixed seeds at Dec 31. Compare all fields. Trace each reason to a real fact. Exercise each result kind and change age alone. |
| F02-TC15 | F02-R08-AC02 | Use equal-date equal-count walk and tai chi across two days, swap the sole favourite and verify the winner follows. Delete one type and verify eligibility and minimum gates anew. |
| F02-TC16 | F02-R09-AC01 | Follow the longitudinal protocol twice, compare per-day traces and check that a recommendation never silently creates a record. |
| F02-TC17 | F02-R09-AC02 | Check sums, same snapshots, identical gates and zero violations. Report counts and fractions without inventing acceptance thresholds. |

## IMP-02.1 — Backend increment

**PO approved B1–B5 including revised B3.3 on 2026-12-13.** [OpenAPI contract](../../docs/openapi.json) · [Scope and decisions](../README.md#backend-decisions)

### F02-R10 — Check-in command and retention

Use [Users versioning](../F00-authentication-profile/design.md) and [activity locators](../F01-activity-logging/design.md). Read the current local D once. POST check-in accepts exactly one of the four CheckIn variants, always for reference_date = D. Return Acknowledgement (200, new state_version and reference_date) after commit. Refetch dashboard. Unknown fields including owner, confirmation timestamps and safety overrides are invalid.

**Discomfort.** Require a physical record with reported discomfort, original date ≤ D, matching ID and revision. Reject rest or none with 422. Bind owner from the partition, demo=false, record identity and revision from the row and confirmed_on from D. Confirmations change the user version, never the activity revision. Set the complete bounded confirmation attribute on this Activities row only, conditioned on the unchanged entry revision and the previous confirmation attribute (or absence) in the same transaction as the Users version update. The binding is implicit in the containing row, including its revision. Never copy this attribute across an edit, move or deletion.

**Approved bound.** Keep one effective reply per local date and the three most recent distinct dates per revision. Under a nondecreasing server UTC clock a change between supported IANA zones can move local today back by up to two calendar dates. Three distinct dates retain the latest applicable answer even across that reversal, including sparse answers. When inserting an earlier D, sort and trim **after** merging. Never apply a later answer early. Reject any future-dated stored answer beyond the two-day envelope as inconsistent with 503. Example: present at D−8, resolved at D−1, increased at D. At D−2 use present, at D−1 use resolved and at D use increased. Test rotation with a fourth date. There is no arbitrary historical dashboard query. This assumes monotonic UTC and the two-day bound. At most two distinct dates can be future, leaving at least one applicable date if one existed. Do not use this optimization for arbitrary historical evaluations or silently truncate inconsistent stored data.

With replace_today=false a different reply already present on D returns 409 answer_conflict. A repeated equal value with a new key can commit the same effective value under the normal user version protocol. With replace_today=true require an existing same-day answer and a fresh version, otherwise 409. Replace only D’s value, including when a newer date is temporarily future. If contradictory same-day values are encountered during evaluation, forward the conflict to the domain. Do not select by arrival order. An explicit replacement can clear that date’s ambiguity. A request racing another answer, edit, move or delete cannot silently win against a changed version. Only the latest valid date per revision counts. Self-reported moderate or severe resolution never releases the hold. The newest unambiguous valid reply appears as confirmation in Record and MildQuestion. Omit it for no answer or conflict.

**Gap.** Only accept a gap reply when the current snapshot qualifies under E3, otherwise return 422 invalid_input. Store at most one {day, reply} in Users. Reconstruct GapAnswer with the current immutable History only on that date and while unchanged. Clear on any profile or activity change. Ignore on other dates. Later answers require a current version. No inference from silence.

**Alarm (B3.3).** Users stores at most one active {signal, reported_at} with the strongest severity (severe > current > prior) and its UTC report timestamp. New reports after closure remove the closure marker. Supply the active signal on every evaluation until explicit closure. Day rollover, lower severity, profile, activity and other check-in changes never clear it. Never suppress urgent precautions.

POST check-in kind alarm_closure requires reference_date=D, professional_guidance=true (the person declares favourable professional guidance to resume activity) and signal_absent=true (the person declares the signal is no longer present). Require literal booleans and reject extra fields. No documents or free text. These are unverified self-declarations. Require current version and active episode (409 alarm_not_active if absent). On a coherent complete snapshot reevaluate through the unchanged domain without the alarm, before conditionally committing against the same version. Preserve every other restriction. Remove active state and store only the closure local day. Never store the assertions or clinical history. Only the normal bounded receipt may remain. Competing writes use B2. A failed condition never clears an alarm. Reissue a competing new signal against the refreshed version after conflict.

Return outcome alarm_closed only after successful closure or exact receipt replay, otherwise saved on successful check-in. Refresh GET dashboard. A 4xx rejection is not a closure. On transport failure or 5xx the consumer must assume uncertainty, preserve precautions, retry the identical command and refresh. Dashboard alarm_state is active, closed_today when D equals the marker, otherwise inactive. Active always wins. Supply alarm_notice on active or closed_today. While closed_today, only if the engine selects activity, override delivery to gentle, add post_closure_today and no_progression, and omit both minute fields. Never change the chosen type or scoring. Render “El cierre se basa en tus declaraciones y no constituye una autorización médica. Si hay una señal de alarma actual o grave, busca atención urgente.” Show urgency before offering closure. Reset removes the fictional state only.

### F02-R11 — Projection and Spanish copy

Map the accepted Decision to the [Decision union](../../docs/openapi.json). Use reason as the stable primary code, restrictions in domain order, factors as the supplied factual arguments, public precautions and questions in their original order. Exclude internal scores. Map check:<id> to a MildQuestion including the original locator even for older reports. Map break_or_missing_logs to GapQuestion. Render the following Spanish copy deterministically. Replace {tipo} using walk → caminata, light_jog → trote suave, calisthenics → calistenia, tai_chi → tai-chi. Append “Referencia histórica: {minutes} min.” only when a historical reference exists. Use exact rational minutes serialized as integer or half-minute text and rounded integer minutes from the engine. Enforce paired presence, exact half-up agreement and absence during holds or suppression at runtime. Do not calculate new scores or durations.

| reason | explanation |
|---|---|
| alarm | Por la señal de alarma comunicada, no se sugiere ejercicio. |
| discomfort_hold | Por las molestias registradas, no se sugiere una nueva sesión. |
| conflict | Hay respuestas distintas para el mismo día. Revisa tu respuesta. |
| mild_check | Antes de sugerir actividad, necesitamos saber cómo siguen las molestias. |
| insufficient_history | Aún hay pocos registros para personalizar la sugerencia de mañana. |
| gap | Han pasado {days_since_activity} días desde la última actividad registrada. |
| return | Indicaste una pausa. Considera retomar la actividad poco a poco. |
| missing_logs | Indicaste que faltan registros. Puedes completarlos y volver a consultar. |
| rest | Registraste {recent_intense} sesiones intensas en los últimos tres días. Considera descansar mañana. |
| no_candidate | No hay una actividad conocida que podamos sugerir para mañana. |
| weighted_selection | Para mañana se sugiere {tipo} según tu historial. Registraste {weekly_type_sessions} sesiones de este tipo en los últimos siete días. |
| tie_preference | Entre opciones similares, se sugiere {tipo} por tus preferencias. |
| tie_days | Entre opciones similares, se sugiere {tipo} porque hace más días que no la registras. |
| tie_affinity | Entre opciones similares, se sugiere {tipo} por su frecuencia en las últimas dos semanas. |
| tie_id | Las opciones resultaron equivalentes. Se sugiere {tipo} por el orden fijo de desempate. |

| Precaution code | text |
|---|---|
| attention | Busca atención profesional por la señal de alarma comunicada. |
| urgent_attention | Busca atención urgente por la señal de alarma comunicada. |
| professional_review | Consulta a un profesional de salud sobre las molestias. |
| review_conflicting_reports | Revisa las respuestas del mismo día antes de continuar. |
| gradual_return | Retoma la actividad de forma gradual. |
| update_logs | Completa los registros que faltan. |
| no_progression | Evita aumentar la duración o la intensidad. |

Discomfort question “¿Cómo siguen las molestias del {original_date}?” maps resolved / present / increased to “Ya no las siento” / “Todavía las siento” / “Han aumentado”. Gap question “¿Hiciste una pausa o faltan registros?” maps return / missing_logs to “Hice una pausa” / “Faltan registros”. Use ISO local dates in the wire text. Explanations and precautions are deterministic domain translations without clinical claims.

### Verification cases

Each row uses the setup and expected result in [requirements](requirements.md). See [tasks](tasks.md) for commands.

| Case | Criterion | Setup and procedure |
|---|---|---|
| F02-TC18 | F02-R10-AC01 | App + stub: advance local time, reconstruct from storage after each write. Check out-of-window unresolved reports, sparse dates, earlier insertion, a two-day zone reversal, fourth-date rotation, stale revision, foreign and future answers. |
| F02-TC19 | F02-R10-AC02 | Stub: reject silent overwrite and outdated CAS, allow explicit replacement after refresh. Race with move and delete. Feed conflicting effective replies and assert conflict hold. |
| F02-TC20 | F02-R10-AC03 | App: branch Luis into return and missing logs, change history and D. Submit resolution for moderate/severe and verify hold. Test prior, current and severe alarm with simultaneous holds and later refresh. |
| F02-TC21 | F02-R11-AC01 | Contract: snapshot each reason and precaution in the mapping. Verify 27.5 exact and 28 visible, reject unpaired or mismatched values, missing minutes on holds, dates and versions. Assert no ranking values and compare personal and demo decisions. |
| F02-TC22 | F02-R10-AC04 | Report prior, current, severe then prior. Reload after midnight, profile, exercise, rest, edits, deletion, mild and gap answers. Verify severity, urgent copy and isolation. |
| F02-TC23 | F02-R10-AC05 | Reject missing, false, extra, wrong-date, absent episode and stale commands. Race two closures and report vs closure. Inject failed and uncertain commits, retry with original receipt. Inspect retained state. |
| F02-TC24 | F02-R10-AC06 | Close with each independent restriction and with eligible activity. Check today, tomorrow, reactivation and demo reset. |

## IMP-03.1 — Frontend design

**IMP-03.1 at a018de3 · PO approved U1–U5 on 2026-12-14 COT.** Only the public demo and shared presentation are in scope. Personal authentication and complete personal flows belong to IMP-04. F04 generation and deployment are excluded. Earlier acceptance applies only to the preceding increments.

[Requirements](requirements.md) · [Task ledger](tasks.md) · [OpenAPI 0.2.0](../../docs/openapi.json)

### F02-R12 · Decision presentation

Use the same confirmed Decision object in SuggestionPanel and InsightsView. Render the target_date as “Para mañana” with its full date relative to D. Label an anchored past example explicitly. Show reason via the backend explanation, never raw codes. Use focus labels Suave, Habitual, Recuperación and Variedad. Preserve the order of questions, restrictions and precautions. Display server strings as text, never HTML. Identify the main action by the discriminated kind.

| Decision | Content and invariant |
|---|---|
| activity | Localized activity, supplied focus, explanation and precautions. If both duration fields exist and restrictions are empty, show visible minutes once as “Referencia histórica” with “Es una idea, no una indicación.” Retain exact historical_minutes unchanged. Do not duplicate a reference already in the explanation. |
| rest | Render the rest explanation and reason. Never convert a suggestion to a logged rest or show a suggested duration. |
| caution | Present explanation, questions and required precautions. Offer clarification or correction only when applicable. Never infer a replacement activity. |

Insights uses the same explanation and selected supplied factors such as sessions, active_days and recent_intense. Keep days_since_activity qualified as time since a registered session. Show only present facts. No invented inference from silence, prediction, diagnosis, model internals, chat or generative button. Link back to the one live question owner. Reject inconsistent pairs, unsafe activity during an alarm, malformed question locators or incompatible closure guidance before publication. Never patch a response by inventing a value.

### F02-R13 · Clarifications

Use DemoAnswer with op answer and exactly one CheckIn, always reference_date=D. Keep a visible question and explicit submit. Cancelling preserves the gate. No answer selected by default.

- For kind discomfort render the server question verbatim. Send its activity_id, original_date, revision, reply resolved / present / increased from “Ya no las siento”, “Todavía las siento”, “Han aumentado”. First answer uses replace_today=false. Offer correction from both the question and the matching mild Record, even if a resolved answer removed the question. An existing confirmation on D requires “¿Reemplazar la respuesta de hoy?” and deliberate confirmation before replace_today=true. A previous-day answer is never replaced by a same-day command. A conflict without an identifiable existing answer requires a refresh, never guess a target. No calendar-based expiry or client-side resolution.
- For kind gap display the provided question and send return for “Hice una pausa” or missing_logs for “Faltan registros”. Offer “Completar registros” where appropriate. After history changes render only current questions. Never infer a break from missing dates.
- Independent moderate, severe, effort, gap and insufficient-history restrictions survive as returned. No clearance for moderate/severe self-report. The demo has one anchored D. Multi-day retention and off-window locators remain covered by backend tests and contract fixtures, outside real anchored browser replay.

### F02-R14 · Persistent alarm safety

Keep “Comunicar señal de alarma” reachable independently of a suggestion. Support prior (“Anterior”), current (“Actual”) and severe (“Grave”) as explicit choices with no preselection. Send kind alarm and signal only in addition to D. No questionnaire, clinical text or identifiers. Display the returned alarm_notice and precaution text, giving urgent attention priority. Allow reporting a stronger signal during an episode. No timer, rest, later exercise, edit, deletion or other answer implies closure.

| State | Required interaction |
|---|---|
| inactive | No closure button. Preserve unrelated restrictions and the report action. |
| active | Announce the alarm before normal content on every active screen. Keep the precaution visible before “Cerrar señal de alarma”. Suppress all exercise suggestions and historical guidance, including cached Insights. Logging past facts remains distinct. |
| closed_today | Show the returned notice. Retain independent restrictions. If activity is supplied, require gentle, post_closure_today, no_progression and both minute fields absent. A new report supersedes closure immediately upon confirmation. |

Closure uses a separate dialog with two independent unchecked boxes, “Recibí orientación favorable de un profesional de salud para retomar la actividad física.” and “Ahora no presento la señal de alarma que comuniqué.” Explain “Este cierre se basa en tus declaraciones y no constituye una autorización médica.” Retain urgent guidance before the action. Do not imply professional verification. Submit kind alarm_closure with professional_guidance=true and signal_absent=true only on explicit confirmation. Clear both controls on cancellation, completion or reopening.

Freeze actionable advice immediately on a pending safety change. On rejected or uncertain report or closure, display “No pudimos confirmar el cambio. Mantén las precauciones.” For a pending report preserve appropriate urgency even if the previous snapshot was inactive. No pending dialog can dismiss urgent attention. Retry only the same candidate deliberately. Reconcile against [the replay owner](../F05-demo-mode/design.md). A demo closure requires a matching success with closed_today. An invalid response, conflict or reload of the prior active log cannot count as closure. Never show a stale exercise idea while a new adverse report remains unresolved. A confirmed reset starts a pristine fictional scenario, never a medical clearance.

### Frontend verification cases

Use [the browser protocol](../browser-verification.md) and the linked criterion as the observable pass condition. Isolated fault cases supplement actual integrated flows.

| Case | Criterion | Setup and action |
|---|---|---|
| F02-TC25 | F02-R12-AC01 | Compare Carlos, Elena and Luis decision fields in Inicio and Insights to each real response. Verify absence of chat requests and advice generated by the client. |
| F02-TC26 | F02-R12-AC02 | Check Carlos after deleting T30, Elena at baseline and a 27.5/28 duration contract fixture. Feed unpaired or restricted minutes in isolated tests. Reject invalid advice. |
| F02-TC27 | F02-R13-AC01 | Create two mild rows, skip then answer one, edit and delete it. Verify other question and original locator. Exercise an older locator in an isolated contract test. |
| F02-TC28 | F02-R13-AC02 | Send present, cancel replacement, then explicitly resolve on D and reopen from the record with increased. Check replace_today and suppression. Reject obsolete locator after an edit. |
| F02-TC29 | F02-R13-AC03 | Branch Luis from reset for both answers. Delete oldest walk. Edit Elena’s latest discomfort to moderate and severe separately. Inspect restrictions and no clearance option. |
| F02-TC30 | F02-R14-AC01 | Report prior, current, severe then prior. Reload, change history and inspect precautions everywhere. Assert no restored duration or suggestion. |
| F02-TC31 | F02-R14-AC02 | Cancel closure and reopen. Try each checkbox alone and keyboard activation. Both checked plus submit must produce one matching answer. Inspect request and notice. |
| F02-TC32 | F02-R14-AC03 | Close on Carlos, check gentle without minutes, report again. Repeat with unresolved mild and moderate reports, Elena’s effort and Luis’s gap. Verify independent gates survive. |
| F02-TC33 | F02-R14-AC04 | Interrupt both report and closure, including after upstream success. Try conflict, delayed response after exit and deliberate retry. Assert the safety barrier and no false confirmation. |

# IMP-04.1 · Personal integration design

Draft awaiting PO review. [Requirements](requirements.md) · [Shared design](../personal-integration.md) · [Tasks](tasks.md)

### F02-R15 · Shared decision and check-ins

Use one validated personal Dashboard.recommendation for Inicio and Insights, with its reference_date, target_date, explanation, focus, factors, questions, restrictions and precautions. Preserve F02-R12 rendering and server order. Suppress absent minutes and blocked guidance in visual and accessible output. No substitute duration, local ranking or generative request. A personal question can concern an older record absent from the 14 visible days. Use the supplied locator without inventing a visible row. Offer full history for context.

POST exactly one CheckIn with reference_date D using the [write protocol](../personal-integration.md). For kind discomfort copy activity_id, original_date and revision from the question or current matching mild row. Use reply resolved, present or increased with the existing Spanish controls. Set replace_today false unless there is an identifiable confirmation on D and the user explicitly confirms replacement. An earlier confirmed_on can remain effective and never implies replacement on D. A missing or contradictory current answer cannot release advice by inference. Refresh on answer_conflict. A successful answer advances state_version without changing entry revision. Preserve independent holds, including E1 for moderate and severe discomfort. For kind gap use reply return or missing_logs only. Never infer an answer from missing data. Render only current questions after each refresh.

### F02-R16 · Alarms, uncertainty and local day

Reuse F02-R14 controls and declarations with personal ownership. Send kind alarm with signal prior, current or severe and D only. Keep urgent attention visible before actions on every protected screen and in overlays. For kind alarm_closure send D and professional_guidance and signal_absent both literally true after separate unchecked declarations and deliberate submit. Never persist declarations, imply clearance or dismiss a hold on cancellation. Confirm Acknowledgement with state_version, reference_date and outcome saved for ordinary answers or alarm_closed for closure. Fetch a coherent dashboard immediately. Until then withhold advice. Never infer closure from a 4xx, transport loss or mere absence of an alarm. If a later user version has superseded the receipt, show current server state and reconcile without attributing a new success to this command.

When active, show alarm_notice with precautions and suppress exercise. When closed_today preserve all independent gates. If the result is activity, require gentle, post_closure_today and no_progression with neither minute field. Do not convert a rest or caution into activity. A fresh report supersedes the closure marker. The accepted [projection](../../backend/src/guidance.py) compares closed_on to current profile-local D, without an elapsed-time window. A zone change can end or restore the same-date overlay while the instant stays fixed. Show the returned state and new date. Do not persist a browser-side closure flag. The explicit reversal test below and in the verification protocol characterizes B3.3. Any stronger hold requires PO review.

### Personal verification cases

Use the [verification protocol](../personal-verification.md). Each linked criterion supplies the required outcome. Local doubles exercise client transitions. Repeat service-dependent behavior with real boundaries under F00-T17. Isolated fault injection remains labelled separately.

| Case | Criterion | Environment | Setup and action | Required observation |
| --- | --- | --- | --- | --- |
| F02-TC34 | F02-R15-AC01 | Local + live | Exercise activity with 27.5/28, omission, rest, insufficient history, conflict and independent moderate and severe holds. Reject unsafe pairs. | Both present the same target, explanation, factors and restrictions. Historical duration appears only as permitted. |
| F02-TC35 | F02-R15-AC02 | Local + live | Answer two reports including an off-window locator. Test present then resolved next day, same-day conflict, replacement cancellation, increased reply, edit and deletion. | Use exact personal locator and current D. Replace only by explicit confirmation for D. Preserve effective earlier resolution. |
| F02-TC36 | F02-R15-AC03 | Local + live | Exercise both replies separately, then edit profile or activity and submit against an old D. Re-read questions after date_changed. | Return and missing logs are distinct. No assumptions after history or date changes. |
| F02-TC37 | F02-R16-AC01 | Local + live | Submit prior, current, severe, prior. Reopen in another session, change profile and activity, inspect all protected screens. | Urgency remains first. A lower signal, unrelated edit, day change or another device cannot silently close it. |
| F02-TC38 | F02-R16-AC02 | Local + live | Try neither, each alone, cancel, reopen and both. Check gentle omission on eligible activity and independent mild, effort and severe restrictions. | Only a matching alarm_closed response and refreshed state support a success claim. Independent gates survive. |
| F02-TC39 | F02-R16-AC03 | Local + live | Race closure and report, fail before and after commit, delay a stale dashboard and test alarm_not_active and refresh failure. | No stale advice or invented closure. A new active report wins over an older response. |
| F02-TC40 | F02-R16-AC04 | Local + live | Execute the fixed-instant reversal and rollover case in the shared protocol. Record the discontinuity and escalate any requested policy change. | Show the backend state for each D. Do not add a client timer or imply medical clearance. |
