"use client";

import React, {useEffect, useState} from "react";
import ReservedHourCard from "@/app/components/reserved-hour-card";
import FixedReserveModal from "@/app/components/Modals/adm-fixed-reserves-modal";
import {jwtDecode} from "jwt-decode";
import {useRouter} from "next/navigation";
import axiosInstance from "@/utils/axios_instance";
import LoadingComponent from "../components/loading/loading";
import MonthlyReservedHourCard from "@/app/components/monthly-reserved-hour-card";
import InfoModal from "@/app/components/Modals/info-modal";
import {Settings2} from "lucide-react";

interface JwtPayload {
    sub: string;
    name: string;
    lastname: string;
    role: string;
    exp: number;
}

export default function ReservedHours() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    const [isAdmin, setIsAdmin] = useState<boolean>(false);
    const [canMakeFixedReserves, setCanMakeFixedReserves] = useState<boolean>(false);

    const [reserveCards, setReserveCards] = useState<ReserveDTO[]>([]);
    const [monthlyReserves, setMonthlyReserves] = useState<ReserveDTO[]>([]);

    const [activeTab, setActiveTab] = useState<"active" | "monthly">("active");

    const [isInfoModalOpen, setIsInfoModalOpen] = useState<boolean>(false);
    const [infoModalMessage, setInfoModalMessage] = useState<string>("");
    const [infoModalSuccess, setInfoModalSuccess] = useState<boolean>(true);

    const handleInfoModalClose = () => {
        setIsInfoModalOpen(false);
    };

    async function fetchActiveReserves() {
        axiosInstance
            .get<ReserveDTO[]>("/reserve/active")
            .then((res) => setReserveCards(res.data))
            .finally(() => setLoading(false));
    }

    async function fetchMonthlyReserves() {
        axiosInstance
            .get<ReserveDTO[]>("/reserve/monthly")
            .then((res) => setMonthlyReserves(res.data))
            .catch((err) => console.error("Error fetching monthly reserves:", err))
            .finally(() => setLoading(false));
    }

    async function getUserCanMakeFixedReserves() {
        axiosInstance
            .get<boolean>("/user/can-make-fixed-reserves")
            .then((res) => setCanMakeFixedReserves(res.data))
            .finally(() => setLoading(false));
    }

    const cancelReserve = async (
        roomId: number,
        date: string,
        startTime: string
    ) => {
        try {
            axiosInstance
                .delete(
                    `/reserve?roomId=${roomId}&startTime=${startTime}&date=${date}`
                )
                .then(() => {
                    setInfoModalMessage("Reserva cancelada con éxito.");
                    setInfoModalSuccess(true);
                    fetchMonthlyReserves();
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
                })
        } catch (error) {
            setInfoModalMessage(
                "Error de conexión. Por favor, inténtelo más tarde."
            );
            setInfoModalSuccess(false);
        }
    };

    useEffect(() => {
        fetchActiveReserves();
        fetchMonthlyReserves();

        const token = document.cookie.split("=")[1];
        if (token) {
            try {
                const decodedToken = jwtDecode<JwtPayload>(token);

                if (decodedToken.role === "ADMIN") {
                    setIsAdmin(true);
                } else {
                    getUserCanMakeFixedReserves();
                }

            } catch (error) {
                console.error("Error decoding token:", error);
            }
        } else {
            router.push("/login");
        }
    }, [router]);

    const tabClass = (on: boolean) =>
        `min-h-[44px] rounded-xl px-2 text-sm sm:min-h-[50px] sm:px-3 sm:text-[17px] transition-colors ${
            on
                ? "bg-white font-extrabold text-brand shadow-[0_1px_3px_rgba(23,37,31,0.14)]"
                : "font-semibold text-ink-muted hover:text-ink"
        }`;

    return (
        <main className="page-wrap flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                    <h1 className="page-title">Mis reservas</h1>
                    <p className="page-sub">Las horas que tenés reservadas en los consultorios.</p>
                </div>
                {(isAdmin || canMakeFixedReserves) && (
                    <button onClick={openModal} className="btn-outline w-full sm:w-auto">
                        <Settings2 className="h-[22px] w-[22px]" aria-hidden="true"/>
                        Administrar mis reservas fijas
                    </button>
                )}
            </div>
            {loading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-sage-bg/60">
                    {<LoadingComponent/>}
                </div>
            )}

            <div role="tablist" className="grid max-w-[560px] grid-cols-2 gap-1.5 rounded-2xl bg-sage-chip p-1.5">
                <button
                    role="tab"
                    aria-selected={activeTab === "active"}
                    onClick={() => setActiveTab("active")}
                    className={tabClass(activeTab === "active")}
                >
                    Activas de la semana
                </button>
                <button
                    role="tab"
                    aria-selected={activeTab === "monthly"}
                    onClick={() => setActiveTab("monthly")}
                    className={tabClass(activeTab === "monthly")}
                >
                    Activas del mes
                </button>
            </div>

            {activeTab === "active" && (
                <>
                    {reserveCards.length === 0 ? (
                        <p className="card px-5 py-8 text-center text-[15px] text-ink-muted sm:text-lg">No tienes reservas activas esta semana.</p>
                    ) : (
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-3.5">
                            {reserveCards.map((reserve, index) => (
                                <ReservedHourCard
                                    key={`active-${index}`}
                                    startTime={reserve.startTime}
                                    endTime={reserve.endTime}
                                    reserveDate={reserve.reserveDate}
                                    room={reserve.roomId}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}

            {activeTab === "monthly" && (
                <>
                    {monthlyReserves.length === 0 ? (
                        <p className="card px-5 py-8 text-center text-[15px] text-ink-muted sm:text-lg">No se encontraron reservas este mes.</p>
                    ) : (
                        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(340px,100%),1fr))] gap-3.5">
                            {monthlyReserves.map((reserve, index) => (
                                <MonthlyReservedHourCard
                                    key={`monthly-${index}`}
                                    startTime={reserve.startTime}
                                    endTime={reserve.endTime}
                                    reserveDate={reserve.reserveDate}
                                    room={reserve.roomId}
                                    canCancel={reserve.canCancel}
                                    cancelReserveFunction={cancelReserve}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}

            <FixedReserveModal isOpen={isModalOpen} onClose={closeModal}/>
            <InfoModal
                isOpen={isInfoModalOpen}
                onClose={handleInfoModalClose}
                message={infoModalMessage}
                success={infoModalSuccess}
            />
        </main>
    );
}
