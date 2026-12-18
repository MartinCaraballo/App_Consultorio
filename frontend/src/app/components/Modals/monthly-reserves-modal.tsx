'use client'

import React, {useEffect, useState} from "react";
import {Repeat, TriangleAlert} from 'lucide-react'
import ModalShell from "@/app/components/ui/modal-shell";
import Alert from "@/app/components/ui/alert";
import {daysOfWeek} from "@/app/components/Modals/adm-fixed-reserves-modal";
import axiosInstance from "@/utils/axios_instance";

export default function MonthlyReservesModal({isOpen, onClose}: {
    isOpen: boolean,
    onClose: () => void
}) {
    const [selectedDay, setSelectedDay] = useState<number | null>(null)
    const [selectedHours, setSelectedHours] = useState<Date[]>([])
    const [dayIndex, setDayIndex] = useState<number>(0);
    const [loading, setLoading] = useState(false);
    const today = new Date();
    const month_names = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Setiembre", "Octubre", "Noviembre", "Diciembre"
    ]

    const [rooms, setRooms] = useState([]);
    const [selectedRoom, setSelectedRoom] = useState(1);
    const [resultType, setResultType] = useState<"success" | "error" | "warning">("success");
    const [resultMessage, setResultMessage] = useState("");

    const [selectedMonth, setSelectedMonth] = useState(month_names[today.getMonth()]);

    const hours = Array.from({length: 16}, (_, i) => {
        const date = new Date();
        date.setHours(7 + i)
        date.setMinutes(0)
        return date
    })

    const toggleHour = (hora: Date) => {
        setSelectedHours(prev =>
            prev.some(h => h.getHours() === hora.getHours())
                ? prev.filter(h => h.getHours() !== hora.getHours())
                : [...prev, hora]
        );
    };

    // Handle room selection in combobox.
    const handleChangeRoom = (value: any) => {
        setSelectedRoom(value);
        // fetchReservedSlots(value, dayIndex);
    };

    // Function to show the hours with 2 digits.
    const formatTime = (date: Date): string => {
        const hours = date.getHours().toString().padStart(2, "0");
        const minutes = date.getMinutes().toString().padStart(2, "0");
        return `${hours}:${minutes}`;
    };

    const createMonthlyReservePayload = () => {
        return selectedHours.map((hour) => {
            const startTime = `${hour.getHours().toString().padStart(2, "0")}:${hour.getMinutes().toString().padStart(2, "0")}`;
            return {
                roomId: selectedRoom,
                startTime,
                dayIndex: dayIndex,
                monthIndex: month_names.indexOf(selectedMonth) + 1 % 12
            };
        });
    };

    const postMonthlyReserves = async () => {
        setLoading(true);
        setResultMessage("");
        const reservesPayload = createMonthlyReservePayload();
        axiosInstance
            .post<string[]>("/reserve/monthly", reservesPayload)
            .then((res) => {
                const data = res.data;
                if (data.length === 0) {
                    setResultMessage("¡Tu reserva ha sido realizada con éxito!");
                    setResultType("success");
                    setTimeout(() => {
                        setResultMessage("");
                    }, 3000);
                    return;
                }
                let message = "No se lograron reservar los siguientes horarios:";
                data.map((hour) => (message += ` - ${hour}`));
                setResultMessage(message);
                setResultType("warning");
                setTimeout(() => {
                    setResultMessage("");
                }, 60000)
            })
            .catch((err) => {
                if (err.response?.status === 401) {
                    setResultMessage("No se cumplen con las condiciones horarias para efectuar la reserva.");
                    setResultType("error");
                } else {
                    setResultMessage("Hubo un error al confirmar la reserva. Revisa la hora y día seleccionada y vuelve a intentarlo.");
                    setResultType("error");
                }
            })
            .finally(() => {
                setLoading(false);
                setSelectedHours([]);
            });
    };

    async function fetchRooms() {
        axiosInstance
            .get("/rooms")
            .then((res) => setRooms(res.data))
            .catch((err) => console.error(err));
    }

    useEffect(() => {
        if (isOpen) {
            Promise.all([
                fetchRooms(),
                // fetchReservedSlots(selectedRoom, dayIndex),
            ]).then(() => setLoading(false));
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const monthOptions = [
        month_names[today.getMonth()],
        month_names[(today.getMonth() + 1) % 12],
    ];
    const dayPlural = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábados"][dayIndex] ?? daysOfWeek[dayIndex];
    const hoursText = selectedHours.length === 0
        ? "ninguna hora todavía"
        : `${selectedHours.length === 1 ? "1 hora" : `${selectedHours.length} horas`} por semana`;

    return (
        <ModalShell
            title="Hacer una reserva mensual"
            subtitle="Las mismas horas, el mismo día, todas las semanas del mes."
            icon={Repeat}
            loading={loading}
            onClose={onClose}
            maxWidth="sm:max-w-[680px]"
            footer={
                <>
                    <div className="flex basis-full flex-col gap-0.5">
                        <span className="text-sm font-bold text-ink-muted">Vas a reservar</span>
                        <span className="text-[17px] font-extrabold">
                            {`${dayPlural} de ${selectedMonth.toLowerCase()} · Consultorio ${selectedRoom} · ${hoursText}`}
                        </span>
                    </div>
                    <button onClick={onClose} className="btn-secondary flex-1 sm:flex-none">
                        Cancelar
                    </button>
                    <button
                        onClick={postMonthlyReserves}
                        className="btn-primary flex-1 sm:min-w-[220px] sm:flex-none"
                        disabled={selectedHours.length === 0}
                    >
                        Reservar
                    </button>
                </>
            }
        >
            <section className="flex flex-col gap-3">
                <h3 className="step"><span className="step-num">1</span>Mes</h3>
                <div className="flex flex-wrap gap-2">
                    {monthOptions.map((m) => (
                        <button
                            key={m}
                            aria-pressed={selectedMonth === m}
                            onClick={() => setSelectedMonth(m)}
                            className={`chip ${selectedMonth === m ? "chip-on" : ""}`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            </section>

            <section className="flex flex-col gap-3">
                <h3 className="step"><span className="step-num">2</span>Día de la semana</h3>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2">
                    {daysOfWeek.map((d, index) => (
                        <button
                            key={d}
                            aria-pressed={dayIndex === index}
                            onClick={() => {
                                const selectedDayIndex = daysOfWeek.indexOf(d);
                                setDayIndex(selectedDayIndex);
                            }}
                            className={`chip px-2 ${dayIndex === index ? "chip-on" : ""}`}
                        >
                            {d}
                        </button>
                    ))}
                </div>
            </section>

            <section className="flex flex-col gap-3">
                <h3 className="step"><span className="step-num">3</span>Consultorio</h3>
                <div className="flex flex-wrap gap-2">
                    {rooms.map((c) => (
                        <button
                            key={c}
                            aria-pressed={String(selectedRoom) === String(c)}
                            onClick={() => handleChangeRoom(c)}
                            className={`chip ${String(selectedRoom) === String(c) ? "chip-on" : ""}`}
                        >
                            {`Consultorio ${c}`}
                        </button>
                    ))}
                </div>
            </section>

            <section className="flex flex-col gap-3">
                <h3 className="step"><span className="step-num">4</span>Horas</h3>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2">
                    {hours.map(hour => {
                        const nextDate = new Date();
                        nextDate.setHours(hour.getHours() + 1);
                        nextDate.setMinutes(0);
                        const isOn = selectedHours.some(selectedHour => selectedHour.getHours() === hour.getHours());
                        return (
                            <button
                                key={hour.getHours()}
                                aria-pressed={isOn}
                                onClick={() => toggleHour(hour)}
                                className={`chip px-1.5 tabular-nums ${isOn ? "chip-on" : ""}`}
                            >
                                {formatTime(hour)} – {formatTime(nextDate)}
                            </button>
                        )
                    })}
                </div>
            </section>

            {
                resultMessage && (
                    resultType === "warning" ? (
                        <div role="status" className="flex items-start gap-2.5 rounded-2xl bg-mine-soft px-4 py-3.5 text-base font-semibold text-mine-ink">
                            <TriangleAlert className="mt-0.5 h-[22px] w-[22px] shrink-0" aria-hidden="true"/>
                            <span>{resultMessage}</span>
                        </div>
                    ) : (
                        <Alert type={resultType === "success" ? "ok" : "error"}>{resultMessage}</Alert>
                    )
                )
            }
        </ModalShell>
    )
}
