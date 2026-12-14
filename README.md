# Patricio Fresia · Abogado Penalista

Sitio profesional en React, TypeScript, Vite y Tailwind CSS. La agenda funciona en modo mock por defecto; la API Express permite conectar Google Calendar y crear invitaciones con Google Meet.

## Requisitos

- Node.js 20 o superior
- npm

## Desarrollo

```bash
npm install
npm run dev
```

Para ejecutar también el backend local:

```bash
npm run dev:full
```

Vite corre en `http://localhost:5173` y deriva `/api` al servidor Express en `http://localhost:3000`. Mientras no haya credenciales de calendario, la interfaz usa exclusivamente datos mock.

## Disponibilidad

Editar `src/config/availability.ts` antes de activar la agenda:

- Confirmar la hora de cierre de lunes, miércoles y viernes.
- Definir días y franja horaria de mañana, si corresponde.
- Elegir el buffer entre turnos (30 o 45 minutos).
- Confirmar el horizonte de cuatro semanas.
- Agregar fechas bloqueadas con formato `YYYY-MM-DD`.
- La duración del bloque se mantiene en 45 minutos.

La agenda mock muestra horarios de demostración. No crea una reserva real, no invita al cliente y no envía enlaces.

## Google Calendar y Google Meet

1. Crear una cuenta de servicio de Google Cloud, habilitar Google Calendar API y generar una clave.
2. Compartir el calendario con el correo de la cuenta de servicio y permiso para modificar eventos.
3. Copiar `.env.example` a `.env` y completar `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY` y `GOOGLE_CALENDAR_ID`. En `GOOGLE_PRIVATE_KEY`, conservar los saltos de línea o escribirlos como `\\n`.
4. Confirmar la disponibilidad en `src/config/availability.ts`, cambiar `VITE_BOOKING_MODE=api` y reiniciar/reconstruir el frontend.
5. Configurar las mismas variables en el proveedor de despliegue. Mantener las credenciales únicamente en variables de entorno; nunca exponerlas con prefijo `VITE_`.

La API consulta Free/Busy antes de ofrecer y confirmar horarios, vuelve a verificar la disponibilidad al reservar, crea un evento con videoconferencia de Meet e invita al email indicado. El motivo escrito en el formulario no se guarda en la descripción del evento.

## Despliegue

### Vercel

Importar el repositorio en Vercel. `vercel.json` configura el build Vite y las rutas de la API serverless. Configurar las variables de Google en Project Settings → Environment Variables. `VITE_BOOKING_MODE` debe ser `api` para reservas reales o `mock` para la demo.

### Netlify

Importar el repositorio en Netlify. `netlify.toml` define el build estático y la función serverless de la API. Configurar las variables de Google y `VITE_BOOKING_MODE` en Site configuration → Environment variables.

El backend también se puede ejecutar como servidor Express independiente con `npm start`; en ese caso, configurar un proxy `/api` en el hosting frontend hacia ese servidor.

## Miniaturas de prensa

Las imágenes de las cinco notas se guardan localmente en `src/assets/cases/`; el navegador no las solicita a los medios. `npm run build` ejecuta la descarga/optimización de `og:image` a WebP de hasta 400 px y conserva las miniaturas existentes. Para correrla manualmente, usar `npm run fetch:case-images`; para actualizarlas, `npm run fetch:case-images -- --refresh`. Si una nota no ofrece una imagen accesible, la tarjeta muestra un placeholder con el nombre del medio.

## Privacidad y publicación

La página `/privacidad` contiene un texto base editable, no asesoramiento legal ni una política validada. Completar domicilio, retención y tratamiento de datos del calendario antes de activar reservas reales. Las fotografías WebP están en `src/assets/images/`; revisar su selección y los textos alternativos antes del lanzamiento.

Los títulos de las referencias de prensa son neutros y no afirman resultados. Verificar los enlaces y su contexto antes de publicar.

## Comandos

- `npm run dev`: frontend Vite
- `npm run dev:api`: API Express con recarga
- `npm run dev:full`: frontend y API
- `npm run build`: verificación TypeScript y build de producción
- `npm run fetch:case-images`: descarga/optimización de miniaturas de prensa
- `npm run lint`: Oxlint
- `npm run typecheck:server`: verificación estricta del backend
