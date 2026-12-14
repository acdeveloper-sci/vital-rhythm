"""Approved Spanish presentation strings for F02-R11."""

REASONS = {
    "alarm": "Por la señal de alarma comunicada, no se sugiere ejercicio.",
    "discomfort_hold": "Por las molestias registradas, no se sugiere una nueva sesión.",
    "conflict": "Hay respuestas distintas para el mismo día. Revisa tu respuesta.",
    "mild_check": "Antes de sugerir actividad, necesitamos saber cómo siguen las molestias.",
    "insufficient_history": "Aún hay pocos registros para personalizar la sugerencia de mañana.",
    "gap": "Han pasado {days_since_activity} días desde la última actividad registrada.",
    "return": "Indicaste una pausa. Considera retomar la actividad poco a poco.",
    "missing_logs": "Indicaste que faltan registros. Puedes completarlos y volver a consultar.",
    "rest": "Registraste {recent_intense} sesiones intensas en los últimos tres días. Considera descansar mañana.",
    "no_candidate": "No hay una actividad conocida que podamos sugerir para mañana.",
    "weighted_selection": "Para mañana se sugiere {tipo} según tu historial. Registraste {weekly_type_sessions} sesiones de este tipo en los últimos siete días.",
    "tie_preference": "Entre opciones similares, se sugiere {tipo} por tus preferencias.",
    "tie_days": "Entre opciones similares, se sugiere {tipo} porque hace más días que no la registras.",
    "tie_affinity": "Entre opciones similares, se sugiere {tipo} por su frecuencia en las últimas dos semanas.",
    "tie_id": "Las opciones resultaron equivalentes. Se sugiere {tipo} por el orden fijo de desempate.",
}

PRECAUTIONS = {
    "attention": "Busca atención profesional por la señal de alarma comunicada.",
    "urgent_attention": "Busca atención urgente por la señal de alarma comunicada.",
    "professional_review": "Consulta a un profesional de salud sobre las molestias.",
    "review_conflicting_reports": "Revisa las respuestas del mismo día antes de continuar.",
    "gradual_return": "Retoma la actividad de forma gradual.",
    "update_logs": "Completa los registros que faltan.",
    "no_progression": "Evita aumentar la duración o la intensidad.",
}
