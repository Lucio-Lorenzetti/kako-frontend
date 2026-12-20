// El backend manda las fechas como "2026-12-22" o "2026-12-22T00:00:00.000000Z".
// new Date("2026-12-22") se interpreta en UTC y en Argentina (UTC-3) cae el
// día anterior. Tomamos solo YYYY-MM-DD y lo armamos en hora local.
export const parseFechaLocal = (fecha) =>
  new Date(`${String(fecha).slice(0, 10)}T00:00:00`);
