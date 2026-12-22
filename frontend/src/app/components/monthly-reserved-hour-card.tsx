import {parseDate, parseTime} from "@/utils/dates";

type propsType = {
    startTime: string,
    endTime: string,
    reserveDate: string,
    room: number,
    canCancel: boolean,
    cancelReserveFunction: (roomId: number, date: string, startTime: string) => void;
}

const MonthlyReservedHourCard = (props: propsType) => {
    const weekDaysName = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

    const startTime = parseTime(props.startTime);

    const endTime = parseTime(props.endTime);

    const reserveDate = parseDate(props.reserveDate);

    // Function to show the hours with 2 digits.
    const formatTime = (date: Date): string => {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    const dayName = weekDaysName[reserveDate.getDay() - 1] ?? "";

    return (
        <div className="card flex flex-wrap items-center gap-3 p-3 sm:gap-4 sm:p-4">
            <div className="flex h-[60px] w-[58px] sm:h-[76px] sm:w-[72px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[14px] bg-brand-soft text-brand">
                <span className="text-[11px] font-bold uppercase sm:text-[13px] tracking-wide">{dayName.slice(0, 3)}</span>
                <span className="text-[22px] font-extrabold sm:text-[28px] leading-none">{reserveDate.getDate()}</span>
            </div>
            <div className="flex min-w-[150px] flex-1 flex-col gap-1">
                <span className="whitespace-nowrap text-lg font-extrabold sm:text-[22px] tabular-nums">
                    {`${formatTime(startTime)} – ${formatTime(endTime)}`}
                </span>
                <span className="text-sm text-ink-muted sm:text-base">
                    {`${dayName} ${reserveDate.getDate()} · Consultorio ${props.room}`}
                </span>
            </div>
            {props.canCancel && (
                <button
                    onClick={() => {
                        props.cancelReserveFunction(props.room, props.reserveDate, formatTime(startTime))
                    }}
                    className="btn-danger btn-sm w-full shrink-0 px-3.5 sm:w-auto">
                    Cancelar
                </button>
            )}
        </div>
    );
}

export default MonthlyReservedHourCard;