# Plan por etapas

Se construye por etapas; el lanzamiento público es al final (todos los roles).

| Etapa | Contenido | Estado |
|---|---|---|
| 0. Bases | Proyecto Next.js + Supabase, esquema completo con los 6 roles y reglas de acceso, login real, elección de rol, sistema visual del prototipo, conversión USD→ARS con dólar BNA, CI | **Aprobada** |
| 1. Núcleo | Perfiles y galería, estudio y publicaciones con condiciones, explorar y filtrar, condiciones solo para miembros, postulaciones con estados, chat, reportes y bloqueos, membresías con Mercado Pago, configuración de la cuenta | **Aprobada** → beta cerrada |
| 2. Confianza | Verificación de identidad, reseñas, mapa del estudio, equipo, carta de invitación, puestos de encargado y aprendiz, centro de seguridad, panel de administración | Pendiente |
| 3. Clientes | Modo Descubrir, likes, cotización por chat, agenda, reserva con seña y pago protegido, Google Calendar, ficha de salud, propinas, cuidados, favoritos | Pendiente |
| 4. Contenido | Seminarios, ebooks, videos y blogs; plan con ventas; referidos; descuento para aprendices | Pendiente |
| 5. Comercio y eventos | Tiendas e insumos, pedidos y envíos (mismo día), exposiciones con puestos pagos, sponsors, premios, impulso, novedades | Pendiente |
| 6. Lanzamiento | Textos legales, AAIP, facturación, carga de estudios reales, pruebas de carga y seguridad, dominio | Pendiente |

## Qué necesita el dueño del proyecto, y cuándo

- **Antes de publicar la etapa 0:** cuentas de Supabase y Vercel. ✅ Supabase creado y con la base cargada; Vercel con las variables cargadas.
- **Etapa 1:** cuenta de Mercado Pago Developers (credenciales de prueba primero). Pasos:
  1. Crear una aplicación en Mercado Pago Developers (tipo "Suscripciones").
  2. Cargar en Vercel `MP_ACCESS_TOKEN` (Access Token de prueba) — Claude lo pide con el formulario seguro, nunca por chat.
  3. En la aplicación → Webhooks: URL `https://guest-franchi834-oss.vercel.app/api/mercadopago/webhook`, eventos "Planes y suscripciones". ✅ Configurado.
  4. Opcional: copiar la clave secreta del webhook a `MP_WEBHOOK_SECRET` (desde una computadora: en la tablet el panel no la deja copiar). Sin ella la app funciona igual: la membresía se activa al volver del pago y la tarea diaria anota los cobros; con ella, todo se actualiza al instante.
- **Etapa 2:** contrato con proveedor de verificación de identidad.
- **Etapa 6:** contador (facturación), abogado (términos y privacidad), dominio.
