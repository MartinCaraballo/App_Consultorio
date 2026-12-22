"use client";

import React, { useEffect, useState } from "react";
import HourCard from "@/app/components/hour-card";
import ConfirmReserveModal from "@/app/components/Modals/confirm-reserve-modal";
import MonthlyReservesModal from "@/app/components/Modals/monthly-reserves-modal";
import InfoModal from "@/app/components/Modals/info-modal";
import axiosInstance from "../../utils/axios_instance";
import LoadingComponent from "../components/loading/loading";
import { Repeat } from "lucide-react";

export default function ReservePage() {
    const [loading, setLoading] = useState(true);
    const [loadingReserves, setLoadingReserves] = useState(false);

    const formatDate = (date: Date): string => {
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const day = date.getDate().toString().padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    // Stores and updates the room selected.
    const [selectedRoom, setSelectedRoom] = useState(1);

    // Boolean to enter to edit mode and exit from it.
    const [editingReserve, setEditingReserve] = useState(false);

    // Function to set the editing reserve mode from the card component.
    const setEditingMode = (mode: boolean) => {
        setEditingReserve(mode);
    };

    // State to manage hours to reserve
    const [hoursToReserve, setHoursToReserve] = useState<string[]>([]);

    // Function to add the selected card to reserve to the list.
    const addHourToReserve = (startTime: string) => {
        setHoursToReserve((prevHours) => [...prevHours, startTime]);
    };

    // Function to remove the canceled card to reserve in the list.
    const removeHourToReserve = (startTimeCanceled: string) => {
        setHoursToReserve((prevHours) => {
            const updatedHours = prevHours.filter(
                (hour) => hour !== startTimeCanceled
            );
            if (updatedHours.length === 0) {
                setEditingReserve(false);
            }
            return updatedHours;
        });
    };

    // Function to clear the list of hours to reserve
    const clearHoursToReserve = () => {
        setHoursToReserve([]);
        setEditingReserve(false);
        setReserveCards([]);
    };

    // State of the modal to confirm reserve.
    const [isModalOpen, setIsModalOpen] = useState(false);
    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    const [isMonthlyModalOpen, setIsMonthlyModalOpen] = useState(false);
    const openMonthlyModal = () => setIsMonthlyModalOpen(true);
    const closeMonthlyModal = () => setIsMonthlyModalOpen(false);

    const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);
    const [infoModalMessage, setInfoModalMessage] = useState<string>("");
    const [infoModalSuccess, setInfoModalSuccess] = useState<boolean>(true);

    const handleInfoModalClose = () => {
        setIsInfoModalOpen(false);
    };

    const updateReserveCardsFromModal = () => {
        fetchReserves(
            selectedRoom,
            selectedDayIndex,
            formatDate(selectedDayDate)
        );
    };

    // Handle room selection in combobox.
    const handleChangeRoom = (value: any) => {
        setSelectedRoom(value);
        clearHoursToReserve();
        setLoadingReserves(true);
        fetchReserves(value, selectedDayIndex, formatDate(selectedDayDate));
    };

    const today = new Date();
    // Name of the days in the week.
    const daysNameOfWeek = [
        "Domingo",
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
        "Sábado",
    ];
    const [selectedDayIndex, setSelectedDayIndex] = useState(today.getDay());
    const [selectedDayDate, setSelectedDayDate] = useState(today);

    // Fetch week days, rooms and reserves data
    const [rooms, setRooms] = useState([]);
    const [weekDates, setWeekDates] = useState([]);
    const [reserveCards, setReserveCards] = useState<ReserveDTO[]>([]);

    async function fetchWeek() {
        try {
            axiosInstance.get("/week").then((res) => setWeekDates(res.data));
        } catch (e) {
            console.log(e);
        }
    }

    async function fetchRooms() {
        try {
            axiosInstance.get("/rooms").then((res) => setRooms(res.data));
        } catch (e) {
            console.log(e);
        }
    }

    async function fetchReserves(
        roomId: number,
        dayIndex: number,
        date: string
    ) {
        try {
            axiosInstance
                .get<ReserveDTO[]>(
                    `/reserve?roomId=${roomId}&dayIndex=${dayIndex}&date=${date}`
                )
                .then((res) => {
                    setReserveCards(res.data);
                })
                .finally(() => setLoadingReserves(false));
        } catch (e) {
            console.log(e);
        }
    }

    const cancelReserve = async (
        roomId: number,
        date: string,
        startTime: string
    ) => {
        try {
            setLoadingReserves(true);
            axiosInstance
                .delete(
                    `/reserve?roomId=${roomId}&startTime=${startTime}&date=${date}`
                )
                .then(() => {
                    setInfoModalMessage("Reserva cancelada con éxito.");
                    setInfoModalSuccess(true);
                    fetchReserves(
                        selectedRoom,
                        selectedDayIndex,
                        formatDate(selectedDayDate)
                    );
                    setIsInfoModalOpen(true);
                })
                .catch((error) => {
                    if (error.response.status === 401) {
                        setInfoModalMessage(
                            "No se cumplen las condiciones horarias para cancelar la reserva."
                        );
                        setInfoModalSuccess(false);
                    } else {
                        setInfoModalMessage(
                            "Error al cancelar la reserva. Por favor, inténtelo de nuevo."
                        );
                        setInfoModalSuccess(false);
                    }
                    setIsInfoModalOpen(true);
                }).finally(() => setLoadingReserves(false));
        } catch (error) {
            setInfoModalMessage(
                "Error de conexión. Por favor, inténtelo más tarde."
            );
            setInfoModalSuccess(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        Promise.all([
            fetchWeek(),
            fetchRooms(),
            fetchReserves(
                selectedRoom,
                selectedDayIndex,
                formatDate(selectedDayDate)
            ),
        ]).then(() => setLoading(false));
    }, []);

    if (loading) {
        return <div>{<LoadingComponent />}</div>;
    }

    const selectedDayLabel = `${daysNameOfWeek[selectedDayDate.getDay()]} ${selectedDayDate.getDate()}`;

    return (
        <main className="page-wrap flex flex-col gap-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                    <h1 className="page-title">Reservar un consultorio</h1>
                    <p className="page-sub">Elegí el día, el consultorio y tocá las horas que necesitás.</p>
                </div>
                {!editingReserve && (
                    <button onClick={openMonthlyModal} className="btn-outline w-full sm:w-auto">
                        <Repeat className="h-[22px] w-[22px]" aria-hidden="true"/>
                        Hacer una reserva mensual
                    </button>
                )}
            </div>

            {/* Paso 1: día */}
            <section className="flex flex-col gap-3">
                <h2 className="step"><span className="step-num">1</span>Día</h2>
                <div className="grid grid-cols-3 gap-2.5 sm:flex sm:overflow-x-auto sm:pb-1">
                    {weekDates.map((day, index) => {
                        const dayDate = new Date(day[0], day[1] - 1, day[2]);
                        const weekDayIndex = dayDate.getDay();
                        const isSelected = selectedDayDate.getDate() === dayDate.getDate();
                        return (
                            <button
                                key={index}
                                aria-pressed={isSelected}
                                onClick={() => {
                                    setSelectedDayIndex(weekDayIndex);
                                    setSelectedDayDate(dayDate);
                                    clearHoursToReserve();
                                    setLoadingReserves(true);
                                    fetchReserves(
                                        selectedRoom,
                                        weekDayIndex,
                                        formatDate(dayDate)
                                    );
                                }}
                                className={`flex min-h-[76px] min-w-0 flex-col items-center justify-center gap-1 rounded-2xl border-[1.5px] px-3.5 py-2 transition-colors sm:min-w-[108px] sm:flex-none ${
                                    isSelected
                                        ? "border-brand bg-brand text-white"
                                        : "border-sage-line bg-white text-ink hover:border-brand"
                                }`}
                            >
                                <span className="text-[15px] font-semibold">{daysNameOfWeek[weekDayIndex]}</span>
                                <span className="text-[26px] font-extrabold leading-none">{dayDate.getDate()}</span>
                            </button>
                        );
                    })}
                </div>
            </section>

            {loadingReserves && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-sage-bg/60">
                    {<LoadingComponent />}
                </div>
            )}

            {/* Paso 2: consultorio */}
            <section className="flex flex-col gap-3">
                <h2 className="step"><span className="step-num">2</span>Consultorio</h2>
                <div className="flex flex-wrap gap-2.5">
                    {rooms.map((option) => {
                        const isSelected = String(option) === String(selectedRoom);
                        return (
                            <button
                                key={option}
                                aria-pressed={isSelected}
                                onClick={() => handleChangeRoom(option)}
                                className={`chip min-h-[52px] px-5 text-[17px] ${isSelected ? "chip-on" : ""}`}
                            >
                                {`Consultorio ${option}`}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Paso 3: horas */}
            <section className="flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="step">
                        <span className="step-num">3</span>
                        <span>{`Horas del ${selectedDayLabel} · Consultorio ${selectedRoom}`}</span>
                    </h2>
                    <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-[15px] text-ink-muted">
                        <span className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-sm border-[1.5px] border-[#B9C4BE] bg-white"/>Libre</span>
                        <span className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-sm bg-brand"/>Elegida por vos</span>
                        <span className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-sm bg-[#D9DFDA]"/>Ocupada</span>
                        <span className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-sm border-[1.5px] border-mine-line bg-[#F6D9B8]"/>Podés cancelarla</span>
                    </div>
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-3">
                    {reserveCards.map((reserve) => {
                        const startTime = new Date();
                        startTime.setHours(reserve.startTime[0]);
                        startTime.setMinutes(reserve.startTime[1]);
                        const endTime = new Date();
                        endTime.setHours(reserve.endTime[0]);
                        endTime.setMinutes(reserve.endTime[1]);
                        return (
                            <HourCard
                                key={reserve.startTime.toString()}
                                clientName={reserve.name}
                                clientLastName={reserve.lastName}
                                startDate={startTime}
                                endDate={endTime}
                                reserveDate={reserve.reserveDate}
                                roomId={reserve.roomId}
                                canCancel={reserve.canCancel}
                                setEditingModeFunction={setEditingMode}
                                addHourToReserveListFunction={addHourToReserve}
                                removeHourToReserveListFunction={
                                    removeHourToReserve
                                }
                                cancelReserveFunction={cancelReserve}
                            />
                        );
                    })}
                </div>
            </section>

            {/* Barra para confirmar: aparece al elegir horas */}
            {editingReserve && (
                <div className="sticky bottom-[92px] z-30 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-ink py-3.5 pl-5 pr-3.5 text-white shadow-[0_12px_32px_rgba(23,37,31,0.28)] md:bottom-4">
                    <span className="text-lg font-semibold">
                        {hoursToReserve.length === 1 ? "1 hora elegida" : `${hoursToReserve.length} horas elegidas`}
                    </span>
                    <button
                        onClick={openModal}
                        className="btn w-full border-[#3DDC97] bg-[#3DDC97] font-extrabold text-[#0B2A1F] hover:border-[#2fc884] hover:bg-[#2fc884] sm:w-auto"
                        disabled={!editingReserve}
                    >
                        Confirmar reserva
                    </button>
                </div>
            )}

            <ConfirmReserveModal
                isOpen={isModalOpen}
                onClose={closeModal}
                hoursToReserve={hoursToReserve}
                selectedDayDate={formatDate(selectedDayDate)}
                selectedRoomId={selectedRoom}
                clearHoursToReserve={clearHoursToReserve}
                updateReserveCards={updateReserveCardsFromModal}
            />
            <InfoModal
                isOpen={isInfoModalOpen}
                onClose={handleInfoModalClose}
                message={infoModalMessage}
                success={infoModalSuccess}
            />
            <MonthlyReservesModal
                isOpen={isMonthlyModalOpen}
                onClose={closeMonthlyModal}
            />
        </main>
    );
}
