'use client';

import axiosInstance from "@/utils/axios_instance";
import {useState} from "react";
import React from "react";
import LoadingComponent from "../components/loading/loading";
import Link from "next/link";
import {ChevronDown, ChevronLeft, ChevronUp} from "lucide-react";
import {daysOfWeek} from "@/app/components/Modals/adm-fixed-reserves-modal";

const UserDataPage = ({searchParams: searchParamsPromise}: { searchParams: Promise<{ userEmail: string }>; }) => {
    const searchParams = React.use(searchParamsPromise);
    const [loading, setLoading] = useState(false);
    const [userReserves, setUserReserves] = useState<ReserveDTO[]>([]);
    const [userFixedReserves, setUserFixedReserves] = useState<ReserveDTO[]>([]);
    const [userMonthCost, setUserMonthCost] = useState<number>(0);
    const [userData, setUserData] = useState<User>();
    const [loadingUserData, setLoadingUserData] = useState(true);
    const [showUserReserves, setShowUserReserves] = useState<boolean>(false);
    const [showFixedReserves, setShowFixedReserves] = useState<boolean>(false);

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
                `/admin/get-user-reserves/${searchParams.userEmail}?startDate=${startDate}&endDate=${endDate}`
            )
            .then((res) => setUserReserves(res.data))
            .finally(() => setLoading(false));
    }

    async function fetchUserFixedReserves() {
        setLoading(true);
        axiosInstance
            .get<ReserveDTO[]>(`/admin/get-user-fixed-reserves/${searchParams.userEmail}`)
            .then((res) => setUserFixedReserves(res.data))
            .finally(() => setLoading(false));
    }

    async function fetchUserMonthlyCost(startDate: string, endDate: string) {
        setLoading(true);
        axiosInstance
            .get<number>(
                `/admin/get-user-monthly-cost/${searchParams.userEmail}?startDate=${startDate}&endDate=${endDate}`
            )
            .then((res) => setUserMonthCost(res.data))
            .finally(() => setLoading(false));
    }

    async function fetchUserData() {
        axiosInstance.get<User>(`/admin/get-user-data/${searchParams.userEmail}`)
            .then((res) => setUserData(res.data))
            .finally(() => setLoadingUserData(false));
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

    const toggleFixedReserves = () => {
        setShowFixedReserves(!showFixedReserves);

        if (!showFixedReserves) {
            fetchUserFixedReserves();
        }
    }
    const toggleUserReserves = () => {
        setShowUserReserves(!showUserReserves);

        if (!showUserReserves) {
            const selectedStartDateFormatted = formatDate(selectedStartDate);
            const selectedEndDateFormatted = formatDate(selectedEndDate);
            Promise
                .all([
                    fetchUserReserves(selectedStartDateFormatted, selectedEndDateFormatted),
                    fetchUserMonthlyCost(selectedStartDateFormatted, selectedEndDateFormatted),
                ])
                .finally(() => setLoading(false));
        }
    }

    React.useEffect(() => {
        fetchUserData()
    }, []);

    const toggleClass =
        "flex min-h-[58px] w-full items-center justify-between gap-3 rounded-[14px] bg-ink px-5 text-left text-lg font-bold text-white transition-colors hover:bg-[#22352d]";

    return (
        <main className="page-wrap flex flex-col gap-6">
            <Link href="/profile" className="flex min-h-[44px] items-center gap-2 self-start text-[17px] font-bold no-underline">
                <ChevronLeft className="h-[22px] w-[22px]" aria-hidden="true"/>
                Volver a mi perfil
            </Link>
            <div className="flex flex-col gap-1.5">
                <span className="text-base font-bold text-ink-muted">Información de</span>
                <h1 className="page-title">
                    {loadingUserData ? `Cargando...` : `${userData?.name} ${userData?.lastName}`}
                </h1>
            </div>
            {loading && (
                <div>{<LoadingComponent/>}</div>
            )}

            <section className="card flex flex-wrap items-end gap-4 p-5">
                <span className="basis-full text-lg font-extrabold">Período a consultar</span>
                <label className="field-label flex-[1_1_220px]">
                    Desde
                    <input
                        type="date"
                        className="field-input"
                        value={`${formatDate(selectedStartDate)}`}
                        onChange={handleStartDateChange}
                    />
                </label>
                <label className="field-label flex-[1_1_220px]">
                    Hasta
                    <input
                        type="date"
                        className="field-input"
                        value={`${formatDate(selectedEndDate)}`}
                        onChange={handleEndDateChange}
                    />
                </label>
            </section>

            <section className="flex flex-col gap-3.5">
                <button onClick={toggleUserReserves} aria-expanded={showUserReserves} className={toggleClass}>
                    <span>{showUserReserves ? "Ocultar Reservas" : "Mostrar Reservas"}</span>
                    {showUserReserves
                        ? <ChevronUp className="h-[22px] w-[22px]" aria-hidden="true"/>
                        : <ChevronDown className="h-[22px] w-[22px]" aria-hidden="true"/>}
                </button>
                {showUserReserves && (
                    <>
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
                                            <td>
                                                {reserve.isMonthly
                                                    ? <span className="pill-monthly">Mensual</span>
                                                    : "Semanal"}
                                            </td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex items-baseline gap-3 self-end rounded-[14px] bg-brand-soft px-[22px] py-4 text-brand">
                            <span className="text-[17px] font-bold">Costo mensual total</span>
                            <span className="text-[28px] font-extrabold tabular-nums">{`$${userMonthCost}`}</span>
                        </div>
                    </>
                )}
            </section>

            {userData?.canMakeFixedReserve && (
                <section className="flex flex-col gap-3.5">
                    <button onClick={toggleFixedReserves} aria-expanded={showFixedReserves} className={toggleClass}>
                        <span>{showFixedReserves ? "Ocultar Reservas Fijas" : "Mostrar Reservas Fijas"}</span>
                        {showFixedReserves
                            ? <ChevronUp className="h-[22px] w-[22px]" aria-hidden="true"/>
                            : <ChevronDown className="h-[22px] w-[22px]" aria-hidden="true"/>}
                    </button>
                    {showFixedReserves && (
                        <div className="overflow-x-auto">
                            <table className="data-table min-w-[440px]">
                                <thead>
                                <tr>
                                    <th scope="col" style={{width: "30%"}}>Consultorio</th>
                                    <th scope="col" style={{width: "30%"}}>Día</th>
                                    <th scope="col" style={{width: "40%"}}>Hora</th>
                                </tr>
                                </thead>
                                <tbody>
                                {userFixedReserves.map((reserve, index) => {
                                    const startTime = new Date();
                                    startTime.setHours(reserve.startTime[0]);
                                    startTime.setMinutes(reserve.startTime[1]);
                                    const endTime = new Date();
                                    endTime.setHours(reserve.endTime[0]);
                                    endTime.setMinutes(reserve.endTime[1]);
                                    return (
                                        <tr key={index}>
                                            <td>Consultorio {reserve.roomId}</td>
                                            <td>{daysOfWeek[reserve.dayIndex]}</td>
                                            <td className="tabular-nums">{formatTime(startTime)} – {formatTime(endTime)}</td>
                                        </tr>
                                    );
                                })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}
        </main>
    );
};

export default UserDataPage;
