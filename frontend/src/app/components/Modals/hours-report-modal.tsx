import axiosInstance from "@/utils/axios_instance";
import {useState} from "react";
import React from "react";
import ModalShell from "@/app/components/ui/modal-shell";
import {FileText} from "lucide-react";

const HoursReportModal = ({isOpen, onClose}: { isOpen: boolean, onClose: () => void }) => {

    const [loading, setLoading] = useState(false);
    const [userReserves, setUserReserves] = useState<ReserveDTO[]>([]);
    const [userMonthCost, setUserMonthCost] = useState<number>(0);

    const today = new Date();
    const [selectedStartDate, setSelectedStartDate] = React.useState<Date>(new Date(today.getFullYear(), today.getMonth(), 1));
    const [selectedEndDate, setSelectedEndDate] = React.useState<Date>(new Date(today.getFullYear(), today.getMonth() + 1, 0));

    function formatDate(date: Date) {
        const year = date.getFullYear().toString().padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = date.getDate().toString().padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    const formatTime = (date: Date): string => {
        const hours = date.getHours().toString().padStart(2, "0");
        const minutes = date.getMinutes().toString().padStart(2, "0");
        return `${hours}:${minutes}`;
    };

    async function fetchUserReserves(startDate: string, endDate: string) {
        setLoading(true);
        axiosInstance
            .get<ReserveDTO[]>(
                `/reserve/get-user-reserves?startDate=${startDate}&endDate=${endDate}`
            )
            .then((res) => setUserReserves(res.data))
            .finally(() => setLoading(false));
    }

    async function fetchUserMonthlyCost(startDate: string, endDate: string) {
        setLoading(true);
        axiosInstance
            .get<number>(
                `/user/monthly-cost-between-dates?startDate=${startDate}&endDate=${endDate}`
            )
            .then((res) => setUserMonthCost(res.data))
            .finally(() => setLoading(false));
    }

    async function fetchData(startDate: string, endDate: string) {
        setLoading(true);
        await fetchUserReserves(startDate, endDate);
        await fetchUserMonthlyCost(startDate, endDate);
    }

    function handleStartDateChange(e: React.ChangeEvent<HTMLInputElement>) {
        const eventValue = e.target.value;
        const date = eventValue.split('-');
        const dateObject = new Date(parseInt(date[0]), parseInt(date[1]) - 1, parseInt(date[2]));
        setSelectedStartDate(dateObject);
        fetchData(formatDate(dateObject), formatDate(selectedEndDate)).finally(() => setLoading(false));
    }

    function handleEndDateChange(e: React.ChangeEvent<HTMLInputElement>) {
        const eventValue = e.target.value;
        const date = eventValue.split('-');
        const dateObject = new Date(parseInt(date[0]), parseInt(date[1]) - 1, parseInt(date[2]));
        setSelectedEndDate(dateObject);
        fetchData(formatDate(selectedStartDate), formatDate(dateObject)).finally(() => setLoading(false));
    }

    React.useEffect(() => {
        fetchData(formatDate(selectedStartDate), formatDate(selectedEndDate))
    }, []);

    if (!isOpen) return null;

    return (
        <ModalShell
            title="Reporte de horas"
            subtitle="Elegí las fechas para ver tus reservas y el costo."
            icon={FileText}
            loading={loading}
            onClose={onClose}
            maxWidth="sm:max-w-[920px]"
        >
            <div className="flex flex-wrap items-stretch gap-3.5">
                <label className="field-label flex-[1_1_200px]">
                    Desde
                    <input
                        type="date"
                        className="field-input"
                        value={`${formatDate(selectedStartDate)}`}
                        onChange={handleStartDateChange}
                    />
                </label>
                <label className="field-label flex-[1_1_200px]">
                    Hasta
                    <input
                        type="date"
                        className="field-input"
                        value={`${formatDate(selectedEndDate)}`}
                        onChange={handleEndDateChange}
                    />
                </label>
                <div className="flex flex-[1_1_220px] flex-col justify-center gap-1 rounded-2xl bg-brand px-5 py-3.5 text-white">
                    <span className="text-[15px] font-bold text-brand-light">Costo mensual total</span>
                    <span className="text-[30px] font-extrabold leading-tight tabular-nums">{`$${userMonthCost}`}</span>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="data-table">
                    <thead>
                    <tr>
                        <th scope="col" style={{width: "22%"}}>Consultorio</th>
                        <th scope="col" style={{width: "28%"}}>Hora</th>
                        <th scope="col" style={{width: "28%"}}>Fecha</th>
                        <th scope="col" style={{width: "22%"}}>Tipo</th>
                    </tr>
                    </thead>
                    <tbody>
                    {userReserves.map((reserve, index) => {
                        const startTime = new Date();
                        startTime.setHours(reserve.startTime[0]);
                        startTime.setMinutes(reserve.startTime[1]);
                        const endTime = new Date();
                        endTime.setHours(reserve.endTime[0]);
                        endTime.setMinutes(reserve.endTime[1]);
                        const year = reserve.reserveDate[0].toString();
                        const month = reserve.reserveDate[1].toString();
                        const day = reserve.reserveDate[2].toString();
                        return (
                            <tr key={index}>
                                <td>Consultorio {reserve.roomId}</td>
                                <td className="tabular-nums">{formatTime(startTime)} – {formatTime(endTime)}</td>
                                <td className="tabular-nums">{`${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`}</td>
                                <td>{reserve.isMonthly ? <span className="pill-monthly">Mensual</span> : "Semanal"}</td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            </div>
        </ModalShell>
    );
}

export default HoursReportModal;
