"""Reviewed parameters for the deterministic model."""

from dataclasses import dataclass, fields
from fractions import Fraction as Q
from types import MappingProxyType

from .records import identifier, require

ENGINE_VERSION = "1"


@dataclass(frozen=True)
class Parameter:
    default: int | Q
    domain: str
    category: str
    rationale: str
    origin: str = "AI-DEC-001–003,006"
    version: str = "1"


# W: calibratable weight. A: analysis only. S: safety review required.
CATALOGUE = MappingProxyType({
    "alternation_weight": Parameter(Q("0.35"), "fraction [0,1]", "W",
        "Give temporal alternation the strongest individual influence"),
    "diversity_weight": Parameter(Q("0.25"), "fraction [0,1]", "W",
        "Counter weekly concentration"),
    "preference_weight": Parameter(Q("0.25"), "fraction [0,1]", "W",
        "Preserve expressed choices"),
    "historical_affinity_weight": Parameter(Q("0.15"), "fraction [0,1]", "W",
        "Temper novelty with familiarity"),
    "recent_window_days": Parameter(3, "positive integer days", "S",
        "Inspect immediate effort and discomfort"),
    "diversity_window_days": Parameter(7, "positive integer days", "A",
        "Compare weekly distribution"),
    "history_window_days": Parameter(14, "positive integer days", "S",
        "Bound evidence, affinity and reference samples"),
    "alternation_saturation_days": Parameter(4, "positive days", "A",
        "Cap elapsed-time advantage"),
    "min_duration_sessions": Parameter(3, "positive integer sessions", "S",
        "Avoid a reference from isolated samples"),
    "score_tie_margin": Parameter(Q("0.05"), "fraction [0,1]", "A",
        "Treat close scores as equivalent"),
    "preferred_score": Parameter(Q("1"), "fraction [0,1]", "A",
        "Reward declared preference"),
    "nonpreferred_known_score": Parameter(Q("0.5"), "fraction [0,1]", "A",
        "Keep familiar alternatives eligible"),
    "min_history_sessions": Parameter(3, "positive integer sessions", "S",
        "Require repeated evidence"),
    "min_history_active_days": Parameter(2, "positive integer days", "S",
        "Require distributed evidence"),
    "inactivity_gap_days": Parameter(7, "positive integer days", "S",
        "Ask about an interruption in records"),
    "high_effort_session_threshold": Parameter(2, "positive integer sessions", "S",
        "Recognize accumulated effort"),
})
WEIGHTS = tuple(k for k, v in CATALOGUE.items() if v.category == "W")


@dataclass(frozen=True)
class Config:
    version: str
    alternation_weight: Q
    diversity_weight: Q
    preference_weight: Q
    historical_affinity_weight: Q
    recent_window_days: int
    diversity_window_days: int
    history_window_days: int
    alternation_saturation_days: int
    min_duration_sessions: int
    score_tie_margin: Q
    preferred_score: Q
    nonpreferred_known_score: Q
    min_history_sessions: int
    min_history_active_days: int
    inactivity_gap_days: int
    high_effort_session_threshold: int

    def __post_init__(self):
        identifier(self.version, "version")
        require({f.name for f in fields(self)} == set(CATALOGUE) | {"version"}, "catalogue")
        for key, meta in CATALOGUE.items():
            value = getattr(self, key)
            if isinstance(meta.default, Q):
                require(type(value) is Q and 0 <= value <= 1, key)
            else:
                require(type(value) is int and value > 0, key)
            if value != meta.default:
                require(meta.category != "S", key, "protected")
                require(self.version != meta.version, "version", "unchanged")
        require(sum(self.weights) == 1, "weights")
        require(self.recent_window_days <= self.diversity_window_days <= self.history_window_days,
                "windows")
        require(self.min_history_active_days <= self.history_window_days, "active_days")
        require(self.preferred_score >= self.nonpreferred_known_score, "preferences")

    @property
    def weights(self) -> tuple[Q, ...]:
        return (self.alternation_weight, self.diversity_weight,
                self.preference_weight, self.historical_affinity_weight)


DEFAULT = Config("1", **{key: spec.default for key, spec in CATALOGUE.items()})
