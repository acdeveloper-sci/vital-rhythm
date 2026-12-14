from uuid import uuid4

from fastapi.responses import JSONResponse

from wire import Error

MESSAGES = {
    "malformed_request": (400, "No se pudo leer la solicitud."),
    "unauthorized": (401, "Inicia sesión para continuar."),
    "forbidden": (403, "No tienes permiso para realizar esta acción."),
    "profile_missing": (404, "Completa tu perfil para continuar."),
    "activity_missing": (404, "No se encontró el registro."),
    "stale_state": (409, "Los datos cambiaron. Actualiza la información antes de continuar."),
    "revision_conflict": (409, "El registro cambió. Vuelve a consultarlo."),
    "duplicate_key": (409, "Esta solicitud ya se usó para otra acción."),
    "date_changed": (409, "Cambió la fecha local. Actualiza tu información."),
    "answer_conflict": (409, "Ya hay una respuesta para hoy. Confirma si quieres reemplazarla."),
    "alarm_not_active": (409, "No hay una señal activa que cerrar."),
    "demo_operation_limit": (422, "Llegaste al límite de 32 cambios. Restablece la demostración para continuar."),
    "invalid_replay": (409, "Revisa los cambios de la demostración."),
    "payload_too_large": (413, "La solicitud es demasiado grande."),
    "unsupported_media": (415, "El formato de la solicitud no es compatible."),
    "invalid_input": (422, "Revisa los campos indicados."),
    "rate_limited": (429, "Espera un momento antes de volver a intentarlo."),
    "internal_error": (500, "No se pudo completar la solicitud."),
    "unavailable": (503, "No se pudieron consultar o guardar los datos. Inténtalo más tarde."),
}


class Failure(Exception):
    def __init__(self, code="invalid_input", fields=None):
        self.code = code
        self.fields = fields or []
        super().__init__(code)

    def response(self):
        status, message = MESSAGES[self.code]
        body = Error(code=self.code, message=message, fields=self.fields,
                     request_id=uuid4().hex)
        return JSONResponse(body.data(), status, headers={"Cache-Control": "no-store"})


def invalid(path, code="invalid"):
    return Failure(fields=[{"path": path, "code": code}])
