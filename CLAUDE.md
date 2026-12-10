# Guest — instrucciones para Claude

Guest es una app web (PWA) que conecta tatuadores con estudios en Argentina: guest spots,
residencias, puestos, reservas de clientes, seminarios, insumos y exposiciones.
El prototipo original (un HTML de una sola página) es la especificación funcional y visual.

**Quién hace qué:** Claude construye y mantiene el código; el dueño del proyecto revisa cada
cambio en un pull request (no lee código: probalo en la URL de vista previa de Vercel y
explicá los cambios en castellano simple). Todo lo que ve el usuario está en castellano
rioplatense (vos, tenés, podés).

@AGENTS.md

## Lectura obligatoria al empezar una sesión

1. `docs/decisiones.md` — decisiones tomadas y por qué. No las cambies sin preguntar.
2. `docs/plan.md` — etapas y en cuál estamos.
3. Issues abiertos en GitHub — tareas pendientes.

## Stack

- Next.js 16 (App Router, `src/`, Server Actions, `proxy.ts` en lugar de middleware) + Tailwind 4.
  Esta versión es más nueva que tu entrenamiento: leé `node_modules/next/dist/docs/` antes de usar una API.
- Supabase: Postgres + PostGIS, Auth, Storage, Realtime. Las reglas de acceso viven en la base (RLS).
- Mercado Pago para cobros (etapa 1 en adelante). Vercel para hosting y cron.
- pnpm. Node 22.

## Comandos

```bash
pnpm dev            # app en http://localhost:3000 (necesita .env.local, ver .env.example)
pnpm db:start       # Supabase local con Docker (si Docker no corre: dockerd &)
pnpm db:reset       # recrea la base local con migraciones + supabase/seed.sql
pnpm db:test        # tests de reglas de acceso (pgTAP, supabase/tests)
pnpm db:tipos       # regenera src/lib/supabase/tipos.ts — correrlo después de cada migración
pnpm lint && pnpm typecheck && pnpm test && pnpm build   # lo mismo que corre CI
```

## Reglas del código

- **Seguridad en la base, no en la pantalla.** Todo permiso (quién ve condiciones, quién se
  postula, límites de galería) se define con RLS, grants por columna o funciones `security definer`
  con `set search_path = ''`. Cada regla nueva lleva su test en `supabase/tests/`.
- **Plata:** todo lo que mueve dinero se escribe solo desde el servidor con `supabaseAdmin()`
  (las tablas de pagos no aceptan escrituras desde la app). Montos en centavos enteros en TS;
  `numeric` en SQL. Usar `src/lib/precios/` para convertir USD→ARS: nunca a mano.
- **Migraciones:** nunca editar una migración ya mergeada en `main`; crear una nueva. Al mergear a `main`, el workflow `base-de-datos.yml` las aplica solo en Supabase (nube).
- Nombres de tablas, columnas y funciones en castellano, sin abreviar y **sin ñ ni tildes** (`dueno_id`, `resenas`): el parser de tipos de supabase-js no los soporta. Los textos que ve el usuario sí van con ñ y tildes.
- Datos sensibles (ficha de salud, documentos, datos privados) tienen tablas aparte con RLS
  estricta. No loguearlos nunca.
- Validar toda entrada de formularios con zod en el servidor.
- Antes de abrir un PR: lint, typecheck, tests, build y `pnpm db:test` en verde, y probar el
  flujo en el navegador (Playwright está instalado en el entorno de Claude).

## Estructura

```
src/app/(auth)/       ingreso, registro, recuperar contraseña (+ acciones.ts)
src/app/(app)/        la app con sesión: barra superior, menú lateral, navegación inferior
src/app/bienvenida/   elección de rol (una sola vez)
src/app/api/cron/     tareas programadas (Vercel Cron, protegidas con CRON_SECRET)
src/lib/supabase/     clientes: navegador, servidor (con sesión), admin (sin RLS), tipos generados
src/lib/precios/      conversión USD→ARS y cotización del dólar BNA
src/lib/mercadopago/  API de Mercado Pago, firma de webhooks, estados de suscripción
src/lib/membresias.ts suscribirse, sincronizar, registrar cobros, cancelar, ajuste mensual
src/app/api/mercadopago/webhook/  notificaciones de Mercado Pago (verifican firma)
src/lib/roles.ts      roles y secciones del menú por rol y etapa
supabase/migrations/  esquema completo
supabase/tests/       tests de reglas de acceso
docs/                 decisiones y plan
```
