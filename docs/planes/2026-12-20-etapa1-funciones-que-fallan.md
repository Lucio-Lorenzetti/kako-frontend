# Etapa 1: funciones que fallan (front + back)

**Objetivo:** que el cobro, la habilitación de canchas, la confirmación de pago y las fechas hagan lo que dicen, del lado del servidor.

**Decisiones (acordadas con Lucio el 2026-12-20):**
- La seña es **una por turno** (no por jugador). El monto lo calcula el backend: `turno.sena`. El cliente ya no manda `monto` ni `descripcion`.
- "Habilitar / deshabilitar cancha" **funciona de verdad**: se guarda en `precios.habilitada`. Una cancha deshabilitada no muestra turnos ni acepta pagos.
- Al tocar "Pagar", el turno queda **apartado 15 minutos** para ese usuario (`turnos.retenido_hasta`, `turnos.retenido_por`). La preferencia de Mercado Pago vence a los 15 minutos, así no se puede pagar un turno ya liberado. No hace falta cron: vencido el plazo, el turno vuelve a estar libre solo.
- La pantalla de éxito solo dice "pago confirmado" cuando el backend tiene la reserva creada por el webhook (que ya verifica el pago con la API de MP).
- Trabajo en rama `arreglos-etapa-1` en los dos repos (hoy están en `master`). Sin commits salvo que Lucio lo pida.

**Fuera de alcance:**
- Rediseño visual y reescritura general de textos (etapas 2 y 3). Solo se tocan los textos de las pantallas que cambian acá.
- `GenerarTurnosMensuales` solo genera turnos de Interior (`$canchas = ['Interior']`): no se toca.
- `updatePrecioPorCancha` pisa precio/seña de turnos pasados y reservados; `MarcarTurnosInactivos` pasa reservados viejos a inactivo; ruta `/reservas/mias` tapada por `/reservas/{id}`. Quedan anotados para después.
- Los tests de Pest corren en SQLite y hay migraciones solo-PostgreSQL: arreglar la suite queda afuera. La verificación es manual contra el backend local.
- Datos personales del seeder y del footer: los cambia Lucio.

**Requisito previo para verificar:** en `kako-frontend/.env`, `VITE_API_URL` apuntando al backend local; en el `.env` del backend, `FRONTEND_URL=http://localhost:5174` y credenciales de **prueba** de Mercado Pago. Reiniciar ambos.

## Pasos

### Backend (`Kako Padel BackEnd/kako-backend`)

- [ ] 1. Rama y columnas nuevas
  - Archivos: `database/migrations/2026_12_20_000001_add_habilitada_to_precios_table.php`, `database/migrations/2026_12_20_000002_add_retencion_to_turnos_table.php`, `app/Models/Precio.php`, `app/Models/Turno.php`
  - Cambios: `git checkout -b arreglos-etapa-1`. `precios.habilitada` boolean default `true`. `turnos.retenido_hasta` timestamp nullable y `turnos.retenido_por` foreignId nullable a `users` con `nullOnDelete`. Agregar a `fillable`; en Turno, cast `retenido_hasta => datetime`. Cada migración con su `down()` (dropColumn).
  - Cómo volver atrás: `php artisan migrate:rollback --step=2`. No borra ni transforma datos existentes.
  - Verificación: `php artisan migrate` sin errores; `php artisan tinker` → `App\Models\Precio::first()->habilitada` da `true`.

- [ ] 2. Habilitar/deshabilitar cancha desde el admin
  - Archivos: `app/Http/Controllers/Admin/TurnoAdminController.php`, `routes/api.php`
  - Cambios: nuevo método `updateHabilitada(Request $request, $cancha)`: valida `habilitada` boolean y cancha en `['Interior','Exterior']` (422 "Cancha inválida"), `Precio::updateOrCreate(['cancha'=>$cancha], ['habilitada'=>...])`, responde `{habilitada}`. Ruta `PUT /admin/canchas/{cancha}/habilitada` dentro del grupo `auth:sanctum` + `IsAdmin`. `precios()` agrega `habilitada_interior` y `habilitada_exterior`.
  - Verificación: con token de admin, `PUT /api/admin/canchas/Interior/habilitada {"habilitada":false}` → 200; `GET /api/admin/precios` muestra `habilitada_interior: false`. Sin token → 401; con usuario común → 403.

- [ ] 3. Turnos públicos respetan cancha deshabilitada y retención
  - Archivos: `app/Http/Controllers/Api/TurnoController.php`
  - Cambios: `show()` excluye turnos cuya cancha tenga `habilitada = false` y agrega a cada turno `retenido: bool` (`retenido_hasta` > ahora). No exponer `retenido_por`. `getPrecios()` agrega `habilitada_interior` / `habilitada_exterior`.
  - Verificación: con Interior deshabilitada, `GET /api/turnos` no trae turnos de Interior; al volver a habilitar, vuelven.

- [ ] 4. Crear preferencia: monto del servidor + retención de 15 min
  - Archivos: `app/Http/Controllers/Api/MercadoPagoController.php` (`crearPreferencia`, líneas 20-98), `routes/api.php`
  - Cambios:
    - Quitar `monto` y `descripcion` de la validación.
    - Dentro de `DB::transaction`, `Turno::lockForUpdate()->find(...)`. Rechazar con mensaje en castellano: cancha deshabilitada (422 "Esta cancha no está tomando reservas."); `estado != 'disponible'` (409 "Ese turno ya está reservado."); retenido por otro usuario con `retenido_hasta` futuro (409 "Otra persona está pagando este turno. Probá en 15 minutos o elegí otro."); fecha+hora ya pasada (422 "Ese horario ya pasó."). Si pasa, `retenido_hasta = now()->addMinutes(15)`, `retenido_por = auth()->id()`.
    - `unit_price = (float) $turno->sena`; `title = "Seña turno {d/m} {H:i} - Cancha {cancha}"`.
    - `back_urls`: failure `/pago/failure`, pending `/pago/pending` (hoy apuntan a `/failure` y `/pending`, que no existen). Agregar `auto_return => 'approved'`, `expires => true`, `expiration_date_to` = ahora + 15 min en formato `Y-m-d\TH:i:s.vP`.
    - Borrar la ruta pública `POST /mercadopago/preference-debug` (`routes/api.php:22`).
  - Verificación: `POST /api/mercadopago/preference` con `monto: 1` → la preferencia en MP (modo prueba) sale con el valor de la seña, no $1. Segundo usuario sobre el mismo turno dentro de los 15 min → 409. `POST /api/mercadopago/preference-debug` → 404.

- [ ] 5. Webhook seguro ante carreras
  - Archivos: `MercadoPagoController.php` (`handleWebhook`, líneas 120-191)
  - Cambios: procesar solo topics `payment` / `payment_created` (hoy `merchant_order` usa el id de la orden como id de pago). Envolver creación de reserva + cambio de turno en `DB::transaction` con `lockForUpdate` sobre el turno; mantener el dedupe por `referencia_pago`. Si el turno está `disponible` o retenido por el mismo `user_id`: marcarlo `reservado` y limpiar `retenido_hasta`/`retenido_por`. Si no (caso raro: el admin lo cambió a mano): crear igual la reserva pagada, no tocar el turno y `Log::warning('Pago aprobado sobre turno no disponible', [...])` para que se devuelva a mano. Si `total_paid_amount` < `turno.sena`, `Log::warning`.
  - Verificación: pago de prueba aprobado → reserva `pagado` y turno `reservado` sin retención. Reenviar el mismo webhook → `already_processed`, sin reserva duplicada.

- [ ] 6. Consultar estado de un pago
  - Archivos: `app/Http/Controllers/Api/ReservaController.php`, `routes/api.php`
  - Cambios: `GET /pagos/{paymentId}` bajo `auth:sanctum` → método `estadoPago($paymentId)`: busca `Reserva` con `referencia_pago = $paymentId` y `user_id = auth()->id()`, con `turno`. Si existe: `{estado: 'confirmado', reserva: {...}}`; si no: `{estado: 'pendiente'}` (200).
  - Verificación: con el `payment_id` del paso 5 → `confirmado`; con un id inventado → `pendiente`; con otro usuario → `pendiente`.

### Frontend (`Kako Padel FrontEnd/kako-frontend`)

- [ ] 7. Rama, fechas locales y tiempo máximo de espera
  - Archivos: `src/utils/fechas.js` (nuevo), `src/pages/User/ConfirmarReserva.jsx` (184, 202, 218), `src/pages/User/PagoSuccess.jsx` (17), `src/api/api.js`
  - Cambios: `git checkout -b arreglos-etapa-1`. `parseFechaLocal(fecha)` = `new Date(String(fecha).slice(0,10) + "T00:00:00")`, usarlo en vez de `new Date(turno.fecha)`. En `api.js`, `timeout: 15000`.
  - Verificación: un turno del 22/12 se ve 22/12 en confirmar reserva (con el reloj de Windows en Argentina). Backend apagado: la home sale del splash en 15 s.

- [ ] 8. Sesión y rutas privadas
  - Archivos: `src/components/RutaPrivada.jsx` (nuevo), `src/App.jsx`, `src/context/AuthContext.jsx`, `src/components/Admin/Header.jsx`
  - Cambios: `RutaPrivada({ roles, loginPath, children })`: sin usuario → `<Navigate to={loginPath} state={{ from: location }} />`; con rol no permitido → `/`. Envolver `/perfil` y `/reservar/:id` (login `/login`) y el layout admin (roles `admin`, `developer`; login `/admin/login`). En `AuthContext`: ante 401 en `/me`, limpiar token pero **no** navegar (lo hace la guarda); en `logout` borrar también `reserva_pendiente`. En el header admin, el logo solo navega (hoy llama `logout()`). Ruta `*` → página simple "No encontramos esta página" con link al inicio.
  - Verificación: sin sesión, `/admin/usuarios` → `/admin/login`; `/perfil` → `/login`; `/cualquier-cosa` → página 404. Token vencido en la home: la home sigue visible.

- [ ] 9. Home y confirmar reserva con la seña real
  - Archivos: `src/components/Home/Reservas.jsx`, `src/pages/User/ConfirmarReserva.jsx`, `src/components/Home/MercadoPagoButton.jsx`
  - Cambios: en Reservas, turno deshabilitado si `estado !== 'disponible' || t.retenido`; si falla `/turnos`, mostrar "No pudimos cargar los turnos." con botón "Reintentar" (hoy dice "no hay turnos"); si la cancha está deshabilitada, "Por ahora la cancha no toma reservas online."; corregir "cofnirma" y formatear precios con `toLocaleString("es-AR")`. En ConfirmarReserva, la seña mostrada es `turno.sena` (no × jugadores) y debajo del botón deshabilitado se muestra qué falta ("Ingresá tu WhatsApp de 10 dígitos para pagar."). MercadoPagoButton deja de mandar `monto` y `descripcion`, y muestra el `error` del 409/422 del backend tal cual (vienen en castellano).
  - Verificación: la seña que se ve en confirmar = la que cobra MP. Dos navegadores con usuarios distintos sobre el mismo turno: el segundo ve "Otra persona está pagando este turno…".

- [ ] 10. Pantallas de resultado del pago
  - Archivos: `src/pages/User/PagoSuccess.jsx`, `src/pages/User/PagoPending.jsx` (nuevo), `src/App.jsx`
  - Cambios: PagoSuccess toma `payment_id` de la URL y consulta `GET /pagos/{id}` cada 3 s hasta 10 veces. Estados: "Verificando tu pago…" → con `confirmado`: "¡Pago recibido!" y el WhatsApp armado con los datos de la reserva del servidor; si no se confirma: "Todavía no recibimos la confirmación de Mercado Pago. Si ya pagaste, escribinos por WhatsApp con este número de operación: {id}." Sin `payment_id` → mismo mensaje, sin decir "exitoso". Quitar el uso de `/mis-reservas/ultima` y de `reserva_pendiente` como fuente de verdad; no borrar datos al tocar WhatsApp. Ruta `/pago/pending` con "Tu pago está en proceso. Te avisamos por WhatsApp cuando se acredite."
  - Verificación: abrir `/pago/success` a mano → nunca dice "Pago recibido". Pago de prueba aprobado → pasa a "¡Pago recibido!" en pocos segundos.

- [ ] 11. Dashboard y Turnos del admin
  - Archivos: `src/pages/Admin/Dashboard.jsx` (58-88, 120-143), `src/pages/Admin/Turnos.jsx` (24, 109)
  - Cambios: el estado de habilitación se lee de `/admin/precios` (`habilitada_*`) y el botón llama a `PUT /admin/canchas/{cancha}/habilitada`; borrar todo uso de `localStorage` `interiorHabilitada`/`exteriorHabilitada`. Antes del PUT de precios, si `isNaN(precio) || isNaN(sena)` → mensaje "Completá precio y seña antes de guardar." y no enviar. En Turnos, renderizar `error` cuando falla la carga.
  - Verificación: deshabilitar Interior desde el Dashboard → en otra ventana de incógnito la home ya no muestra turnos de Interior. Otro admin ve el mismo estado. Precio vacío + Guardar → mensaje, sin request.

- [ ] 12. Verificación final
  - `npm run lint` y `npm run build` en el front sin errores nuevos.
  - Recorrido completo con MP en modo prueba: elegir turno → login → confirmar → pagar → éxito verificado → WhatsApp. Repetir con pago rechazado (`/pago/failure`).
  - Revisión del diff con la skill `verifying` antes de dar por terminado.
