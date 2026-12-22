// El backend envía las fechas como "2026-12-22" y las horas como "08:00:00".

// No usar new Date("2026-12-22"): lo interpreta en UTC y en Uruguay da el día anterior.
export function parseDate(date: string): Date {
    const [year, month, day] = date.split("-").map(Number);
    return new Date(year, month - 1, day);
}

// Devuelve la fecha de hoy con la hora indicada.
export function parseTime(time: string): Date {
    const [hours, minutes] = time.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
}
