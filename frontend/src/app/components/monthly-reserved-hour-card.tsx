type propsType = {
    startTime: number[],
    endTime: number[],
    reserveDate: number[],
    room: number,
    canCancel: boolean,
    cancelReserveFunction: (roomId: number, date: string, startTime: string) => void;
}

const MonthlyReservedHourCard = (props: propsType) => {
    const weekDaysName = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

    const startTime = new Date();
    startTime.setHours(props.startTime[0]);
    startTime.setMinutes(props.startTime[1]);

    const endTime = new Date();
    endTime.setHours(props.endTime[0]);
    endTime.setMinutes(props.endTime[1]);

    const reserveDate = new Date(props.reserveDate[0], props.reserveDate[1] - 1, props.reserveDate[2]);

    // Function to show the hours with 2 digits.
    const formatTime = (date: Date): string => {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    const formatDate = (date: number[]): string => {
        const year = date[0].toString().padStart(2, '0');
        const month = date[1].toString().padStart(2, '0');
        const day = date[2].toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    const dayName = weekDaysName[reserveDate.getDay() - 1] ?? "";

    return (
        <div className="card flex flex-wrap items-center gap-4 p-4">
            <div className="flex h-[76px] w-[72px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[14px] bg-brand-soft text-brand">
                <span className="text-[13px] font-bold uppercase tracking-wide">{dayName.slice(0, 3)}</span>
                <span className="text-[28px] font-extrabold leading-none">{reserveDate.getDate()}</span>
            </div>
            <div className="flex min-w-[150px] flex-1 flex-col gap-1">
                <span className="whitespace-nowrap text-[22px] font-extrabold tabular-nums">
                    {`${formatTime(startTime)} – ${formatTime(endTime)}`}
                </span>
                <span className="text-base text-ink-muted">
                    {`${dayName} ${reserveDate.getDate()} · Consultorio ${props.room}`}
                </span>
            </div>
            {props.canCancel && (
                <button
                    onClick={() => {
                        props.cancelReserveFunction(props.room, formatDate(props.reserveDate), formatTime(startTime))
                    }}
                    className="btn-danger btn-sm w-full shrink-0 px-3.5 sm:w-auto">
                    Cancelar
                </button>
            )}
        </div>
    );
}

export default MonthlyReservedHourCard;