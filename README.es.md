<p align="center"><img src="assets/ritmo-vital-logo.png" alt="Ritmo Vital 60+" width="260"></p>

# Ritmo Vital 60+

**Tu compañero para mantenerte en movimiento.**

Un compañero digital para personas mayores de 60 años que desean mantenerse activas, construir una rutina variada y tomar decisiones cotidianas informadas a su propio ritmo.

[English](README.md) · [Abrir la aplicación](https://ritmo-vital.amplify.app) · [Estado de la API](https://vilyeb7v5f.execute-api.us-east-2.amazonaws.com/health) · [Especificaciones](specs/README.md)

**Hackathon AWS Código Facilito 2026 · Equipo Z668 · Impacto social**

## El desafío

Mantenernos activos no significa hacer más cada día. También significa reconocer cuándo variar una actividad, disminuir la intensidad o descansar. Muchas herramientas de actividad física enfatizan metas, competencia y métricas de rendimiento antes que autonomía y orientación comprensible.

Ritmo Vital integra el registro cotidiano de actividad y las recomendaciones explicables en una experiencia en español diseñada alrededor de las personas mayores, sin requerir dispositivos de medición adicionales.

## Qué nos diferencia

- **Registro sencillo:** caminata, trote suave, calistenia, taichí y descanso explícito; registro del esfuerzo y las molestias percibidas, con edición y eliminación de actividades.
- **Orientación personalizada:** un motor determinista considera actividad reciente, preferencias, esfuerzo, descanso y molestias reportadas para sugerir una actividad o alternativa más prudente para mañana.
- **Un ritmo, no una puntuación:** historial visual de 14 días que distingue actividad, descanso registrado y ausencia de información; muestra totales, variedad y registros individuales sin inventar una puntuación de salud.
- **Cuentas personales:** identidad mediante correo electrónico y registros personales protegidos, diseñados para acceder desde distintos dispositivos.
- **Experiencia accesible:** diseño adaptable, tipografía legible y estados de interacción claros, pensados para personas mayores. No se afirma una certificación formal de accesibilidad.

Ritmo Vital ofrece orientación general de bienestar, no diagnósticos, tratamientos ni prescripciones clínicas individualizadas de ejercicio. Sus reglas no están validadas clínicamente. El motor de recomendaciones no depende de IA generativa.

## Experimenta Ritmo Vital

Abre la [aplicación](https://ritmo-vital.amplify.app) y explora los perfiles ficticios en modo demostración sin introducir datos personales:

| Perfil | Escenario | Qué explorar |
|---|---|---|
| Carlos, 68 años | Actividad regular y variada | Registro y sugerencias de variedad |
| Elena, 65 años | Esfuerzo intenso reciente | Orientación de descanso y recuperación |
| Luis, 72 años | Actividad irregular y pausa reciente | Reincorporación gradual y prudente |

La demostración permite modificar y restablecer los registros ficticios. Las cuentas personales están separadas de los escenarios de demostración.

### Experiencia de usuario

Las siguientes láminas provienen de la aplicación real ejecutada localmente en la revisión `f423d08`, durante interacciones automatizadas con Playwright. No son capturas de la aplicación alojada en producción.

<p align="center"><img src="assets/PW02_recommendation.jpg" alt="Recomendación y diseño adaptable a escritorio y móvil" width="900"></p>

<p align="center"><img src="assets/PW03_history.jpg" alt="Historial interactivo de catorce días" width="900"></p>

[Registro de actividad](assets/PW01_activity.jpg) · [Escenario de recuperación](assets/PW04_recovery.jpg)

## Arquitectura AWS

<p align="center"><img src="assets/aws-architecture.svg" alt="Arquitectura AWS de Ritmo Vital" width="1000"></p>

| Servicio | Responsabilidad |
|---|---|
| AWS Amplify | Alojamiento de la aplicación web estática |
| Amazon Cognito | Identidad y autenticación |
| Amazon API Gateway | API HTTP y autorización JWT de rutas protegidas |
| AWS Lambda | Backend FastAPI y motor determinista de recomendaciones |
| Amazon DynamoDB | Perfiles y registros de actividad |
| Amazon CloudWatch | Registros operativos |

La infraestructura se define mediante AWS CDK y se aprovisiona con AWS CloudFormation en `us-east-2`. El despliegue utiliza permisos IAM restringidos, una frontera de permisos para la carga de trabajo, invocaciones Lambda acotadas y un origen CORS explícito. Las tablas DynamoDB y el User Pool de Cognito tienen protección contra eliminación.

### Estado de despliegue y verificación

El backend de producción fue reportado como desplegado correctamente el 14 de diciembre de 2026 (hora de Colombia), con 31 recursos CloudFormation y 10 outputs verificados. Superó cinco pruebas smoke de producción: health público, demo ficticia, rechazo de ruta protegida sin autenticación, CORS desde origen autorizado y rechazo CORS desde origen externo.

El alojamiento Amplify y su origen HTTPS están aprovisionados. La aceptación integral del frontend alojado y las pruebas de extremo a extremo con cuentas reales deben confirmarse por separado. Es un MVP de hackathon, no un producto validado clínicamente ni certificado formalmente en seguridad.

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | Vue 3, TypeScript, Vite, CSS, AWS Amplify Auth |
| Backend | Python 3.13, FastAPI, Pydantic, Mangum, Boto3 |
| Datos | DynamoDB, capacidad bajo demanda |
| Infraestructura | AWS CDK, TypeScript, CloudFormation |
| Calidad | pytest, Playwright, contratos API, aserciones CDK |
| Empaquetado | uv, npm, ZIP Lambda reproducible para Linux ARM64 |

## Ingeniería y calidad

El proyecto sigue un proceso de desarrollo dirigido por especificaciones (SDD) con agentes de programación supervisados por una persona. Los requisitos, criterios de aceptación, tareas y pruebas se mantienen diferenciados. Las interacciones automatizadas en navegador y la evidencia visual complementan las pruebas del backend y la infraestructura.

El despliegue de producción se sometió a controles de integridad del paquete, revisión de conjuntos de cambios CloudFormation, revisión de permisos mínimos y pruebas smoke reales. El motor de recomendaciones es determinista y verificable; la asistencia generativa opcional no forma parte del núcleo entregado.

## Ejecución local

Requisitos: Python 3.13, uv, Node.js y npm. Ejecuta cada servicio desde la raíz del repositorio en una terminal PowerShell independiente. El flujo local de demostración no requiere credenciales AWS.

```powershell
cd backend
uv sync --locked --python 3.13
uv run --locked --python 3.13 pytest -q
uv run --locked --python 3.13 uvicorn main:app --app-dir src
```

En otra terminal:

```powershell
cd frontend
npm ci --no-audit --no-fund
npm run typecheck
npm run build
npm run dev -- --host 127.0.0.1 --strictPort
```

Abre [http://127.0.0.1:5173](http://127.0.0.1:5173). El endpoint health local está en [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health).

Consulta las [especificaciones](specs/README.md) para conocer los requisitos y checkpoints. Antes de cualquier despliegue AWS, consulta el procedimiento de infraestructura; no utilices políticas de ejecución sin restricciones.

## Hackathon

Desarrollado para el Hackathon AWS Código Facilito 2026, categoría impacto social, equipo Z668. Un MVP de desarrollo individual centrado en autonomía, orientación comprensible y uso responsable de tecnología en la nube.

## Autor

**Adolfo J. Cardozo S.**

Computación científica · Inteligencia artificial aplicada · Desarrollo de software

Creador y desarrollador de Ritmo Vital.

Participación individual — Equipo Z668  
AWS Hackathon 2026 · Código Facilito

[Sitio web](https://acscicomp.com) · [GitHub](https://github.com/acdeveloper-sci)

## Licencia

Este proyecto se distribuye bajo la [licencia MIT](LICENSE).