type propsType = {
    day: Date,
    hourCuantity: number,
    maxHours?: number
}

const HourPanelCard = (props: propsType) => {
    const daysNameOfWeek = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const max = props.maxHours && props.maxHours > 0 ? props.maxHours : 1;
    const percent = Math.min(100, Math.round((props.hourCuantity / max) * 100));

    return (
        <div className="grid min-h-[58px] grid-cols-[124px_minmax(0,1fr)_76px] items-center gap-3 border-t border-sage-line2 sm:grid-cols-[160px_minmax(0,1fr)_90px] sm:gap-4">
            <span className="text-lg font-bold">
                {`${daysNameOfWeek[props.day.getDay() - 1]} ${props.day.getDate()}`}
            </span>
            <div className="h-3.5 overflow-hidden rounded-full bg-[#EDF1EE]" aria-hidden="true">
                <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }}/>
            </div>
            <span className="text-right text-lg font-bold tabular-nums">
                {props.hourCuantity === 1 ? "1 hora" : `${props.hourCuantity} horas`}
            </span>
        </div>
    );
}

export default HourPanelCard;
