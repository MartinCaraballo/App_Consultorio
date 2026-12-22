import {useState} from "react";

type propsType = {
    startDate: Date,
    endDate: Date,
    reserveDate: string,
    roomId: number,
    clientName?: string,
    clientLastName?: string,
    canCancel: boolean,
    setEditingModeFunction: (mode: boolean) => void;
    addHourToReserveListFunction: (selectedStartTime: string) => void;
    removeHourToReserveListFunction: (canceledStartTime: string) => void;
    cancelReserveFunction: (roomId: number, date: string, startTime: string) => void;
}

const HourCard = (props: propsType) => {

    // Function to show the hours with 2 digits.
    const formatTime = (date: Date): string => {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    // Boolean indicating if the card is being selected or not.
    const [editingMode, setEditingMode] = useState(false);

    const isTaken = !!props.clientName;
    const isCancelable = props.canCancel;
    const isSelected = !isTaken && editingMode;

    let boxClass = "border-sage-line bg-white text-ink";
    let statusClass = "font-semibold text-brand";
    let statusText = "Libre";
    if (isCancelable) {
        boxClass = "border-mine-line bg-mine-soft text-ink";
        statusClass = "font-bold text-mine-ink";
        statusText = `Reservado por ${props.clientName} ${props.clientLastName}`;
    } else if (isTaken) {
        boxClass = "border-sage-taken bg-sage-taken text-[#3E4B45]";
        statusClass = "text-ink-soft";
        statusText = `Ocupada · ${props.clientName} ${props.clientLastName}`;
    } else if (isSelected) {
        boxClass = "border-brand bg-brand text-white";
        statusClass = "font-bold text-brand-light";
        statusText = "Elegida ✓";
    }

    return (
        <div className={`flex min-h-[68px] items-center justify-between gap-3 rounded-2xl border-[1.5px] py-2.5 pl-3.5 pr-2.5 sm:min-h-[92px] sm:py-3.5 sm:pl-4 sm:pr-3 ${boxClass}`}>
            <div className="flex min-w-0 flex-col gap-1">
                <span className="whitespace-nowrap text-lg font-extrabold tabular-nums tracking-tight sm:text-[22px]">
                    {`${formatTime(props.startDate)} – ${formatTime(props.endDate)}`}
                </span>
                <span className={`line-clamp-2 text-[13px] leading-snug sm:text-[15px] ${statusClass}`}>{statusText}</span>
            </div>
            {!props.clientName && !editingMode && (
                <button
                    onClick={() => {
                        props.setEditingModeFunction(true);
                        setEditingMode(true);
                        props.addHourToReserveListFunction(formatTime(props.startDate));
                    }}
                    className="btn-outline btn-sm shrink-0 px-3.5">
                    Elegir
                </button>
            )}
            {!props.clientName && editingMode && (
                <button
                    onClick={() => {
                        setEditingMode(false);
                        props.removeHourToReserveListFunction(formatTime(props.startDate));
                    }}
                    className="btn btn-sm shrink-0 border-white bg-transparent px-3.5 text-white hover:bg-white/10">
                    Quitar
                </button>
            )}
            {props.canCancel && (
                <button
                    onClick={() => {
                        props.cancelReserveFunction(props.roomId, props.reserveDate, formatTime(props.startDate))
                    }}
                    className="btn-danger btn-sm shrink-0 px-3">
                    Cancelar
                </button>
            )}
        </div>
    );
}

export default HourCard;