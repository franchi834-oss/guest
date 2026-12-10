# Decisiones del proyecto

Registro de decisiones tomadas con el dueño del proyecto. Para cambiar una, preguntar primero
y anotar acá la nueva fecha y el motivo.

## Producto

| Fecha | Decisión |
|---|---|
| 2026-12-09 | **Mercado inicial: Argentina.** |
| 2026-12-09 | **Versión web primero** (PWA instalable). App nativa más adelante, reutilizando el backend. |
| 2026-12-09 | **Todos los roles en el lanzamiento público:** tatuador, estudio, cliente, aprendiz, tienda y organizador. Se construye por etapas y se lanza al final; se recomienda una beta cerrada después de la etapa 1. |
| 2026-12-09 | **Claude construye y mantiene; el dueño revisa** cada cambio en un pull request. |
| 2026-12-09 | **Dominio:** se define más adelante. Mientras tanto, la URL gratuita de Vercel. |

## Precios y cobros

| Fecha | Decisión |
|---|---|
| 2026-12-09 | **Precios definidos en USD, cobrados en ARS** al tipo de cambio del día. Se muestran como "$ 8.300 · USD 5". |
| 2026-12-09 | **Cotización: dólar oficial Banco Nación, billete, precio de venta.** Fuente: página del BNA; respaldo: DolarApi "oficial" (misma cotización). Si ambas fallan, se usa la última guardada. La fuente es configurable. |
| 2026-12-09 | **Redondeo hacia arriba a la centena** ($ 8.250 → $ 8.300). |
| 2026-12-09 | **Precio congelado al pagar:** cada pago guarda monto USD, monto ARS y la cotización usada. |
| 2026-12-09 | **Precios que cargan los usuarios** (cursos, insumos, puestos de expo, turnos): cada uno elige USD o ARS. |
| 2026-12-10 | **Membresía combinada tatuador + estudio:** USD 14 (5 + 9) y USD 21 con ventas (8 + 13). |
| 2026-12-10 | **Comisiones en 0 %** sobre señas, pedidos de insumos, propinas e impulsos. Se mantienen cursos 2 % y puestos de expo 5 %. |
| 2026-12-10 | **Cobro de membresías:** suscripción mensual de Mercado Pago en pesos. El monto se calcula al suscribirse y **se ajusta una vez por mes** al dólar BNA del día (la API de Mercado Pago permite cambiar el monto de una suscripción). Quien cancela conserva la membresía hasta el final del período pago; hay 3 días de gracia después de cada fecha de cobro. Para cambiar de plan hay que cancelar el actual. |
| 2026-12-09 | **Proveedor de pagos: Mercado Pago.** Suscripciones para membresías; pagos divididos (marketplace) para el resto, así la plata no pasa por la app. |

## Técnicas

| Fecha | Decisión |
|---|---|
| 2026-12-09 | Next.js 16 + Supabase + Vercel. |
| 2026-12-09 | **Cache Components desactivado:** casi todo depende de la sesión; render dinámico simple. Reevaluar si hay problemas de rendimiento. |
| 2026-12-10 | **Un rol por cuenta,** elegido una vez después del registro, con una excepción: existe el rol **tatuador con estudio** (`tatuador_estudio`), que cuenta como tatuador y como estudio. Un tatuador o un estudio puede pasar a ese rol desde su perfil. En la base se usa `tiene_rol()` en lugar de comparar el rol directamente. |
| 2026-12-09 | Comisiones de la app en la tabla `comisiones` (editable sin deploy). |

## Pendientes de decidir

- **Pago protegido de la seña:** confirmar en la documentación de Mercado Pago cómo retener el dinero hasta el turno.
- **Membresía combinada:** hoy es la suma exacta (USD 14 y 21). Se puede ofrecer con descuento si se quiere.
- **Cambio de plan sin cancelar:** hoy hay que cancelar y volver a suscribirse.
- **Verificación de identidad:** elegir proveedor con validación RENAPER.
- **Legal:** términos, privacidad, registro de base de datos ante la AAIP, facturación electrónica (ARCA) con un contador.
