"use client";

import React, {useEffect, useState} from "react";
import axiosInstance from "@/utils/axios_instance";
import {TimeInput} from "@heroui/date-input";
import {Time} from "@internationalized/date";
import {MappedTimeValue, TimeValue} from "@react-types/datepicker";
import {CalendarClock, Clock, Plus, TriangleAlert} from "lucide-react";
import ModalShell from "@/app/components/ui/modal-shell";
import Alert from "@/app/components/ui/alert";
import Spinner from "@/app/components/ui/spinner";

export const daysOfWeek = [
    "Lunes",
    "Martes",
    "Miércoles",
    "Jueves",
    "Viernes",
    "Sábado",
];

const FixedReserveModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
                                                                                   isOpen,
                                                                                   onClose,
                                                                               }) => {
    // Function to show the hours with 2 digits.
    const formatTime = (date: Date): string => {
        const hours = date.getHours().toString().padStart(2, "0");
        const minutes = date.getMinutes().toString().padStart(2, "0");
        return `${hours}:${minutes}`;
    };

    const [dayIndex, setDayIndex] = useState<number>(0);
    const [startHour, setStartHour] = useState<TimeValue>(new Time(7, 0));
    const [endHour, setEndHour] = useState<TimeValue>(new Time(23, 0));
    const [status, setStatus] = useState<string>("");
    const [statusType, setStatusType] = useState<"success" | "error" | "warning" | "">("");
    const [reservedSlots, setReservedSlots] = useState<ReserveDTO[]>([]);
    const [reserving, setReserving] = useState<boolean>(false);
    const [rooms, setRooms] = useState([]);
    const [selectedRoom, setSelectedRoom] = useState(1);
    const [loading, setLoading] = useState(true);
    const [loadingReserves, setLoadingReserves] = useState(true);
    const [inputsCorrect, setInputsCorrect] = useState<boolean>(true);

    async function fetchReservedSlots(roomId: number, dayIndex: number) {
        setLoadingReserves(true);
        axiosInstance
            .get(`/reserve/fixed?roomId=${roomId}&dayIndex=${dayIndex}`)
            .then((res) => {
                setReservedSlots(res.data);
            })
            .catch(() => {
                setStatus("Error al cargar las reservas.");
                setStatusType("error");
            })
            .finally(() => setLoadingReserves(false));
    }

    async function fetchRooms() {
        axiosInstance
            .get("/rooms")
            .then((res) => setRooms(res.data))
            .catch((err) => console.error(err));
    }

    // Handle room selection in combobox.
    const handleChangeRoom = (value: any) => {
        setSelectedRoom(value);
        setReservedSlots([]);
        fetchReservedSlots(value, dayIndex);
    };

    const handleTimeChange = (
        event: MappedTimeValue<TimeValue> | null,
        setTime: React.Dispatch<React.SetStateAction<TimeValue>>
    ) => {
        if (!event) return;
        setTime(new Time(event.hour, 0));
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        setLoading(true);

        const startHourFormatted = `${startHour.hour.toString().padStart(2, "0")}:${startHour.minute.toString().padStart(2, "0")}`;
        const endHourFormatted = `${endHour.hour.toString().padStart(2, "0")}:${endHour.minute.toString().padStart(2, "0")}`;

        const payload = {
            dayIndex: dayIndex,
            startTime: startHourFormatted,
            endTime: endHourFormatted,
            roomId: selectedRoom,
        };

        axiosInstance
            .post<string[]>("/reserve/fixed", payload)
            .then((res) => {
                const data = res.data;
                if (data.length === 0) {
                    setStatus("Reserva realizada con éxito.");
                    setStatusType("success");
                    return;
                }
                let message = "Se encontraron reservas en los siguientes horarios:";
                data.map((hour) => (message += `- ${hour}`));
                setStatus(message);
                setStatusType("warning");
            })
            .catch((err) => {
                setStatus(
                    "Error al realizar la reserva. Por favor, inténtelo de nuevo."
                );
                setStatusType("error");
            })
            .finally(() => {
                setLoading(false);
                fetchReservedSlots(selectedRoom, dayIndex);
                setReserving(false);
            });
        setTimeout(() => {
            setStatus("");
            setStatusType("")
        }, 3000);
    };

    const handleCancel = async (
        roomId: number,
        dayIndex: number,
        startTime: string
    ) => {
        setLoading(true);
        axiosInstance
            .delete(
                `/reserve/fixed?roomId=${roomId}&dayIndex=${dayIndex}&startTime=${startTime}`
            )
            .then(() => {
                setStatusType('success');
                setStatus("Reserva cancelada con éxito.");
                fetchReservedSlots(selectedRoom, dayIndex);
            })
            .catch(() => {
                    setStatusType('error');
                    setStatus(
                        "Error al cancelar la reserva. Por favor, inténtelo de nuevo."
                    );
                }
            )
            .finally(() => setLoading(false));
        setTimeout(() => {
            setStatus("");
            setStatusType("")
        }, 3000);
    };

    useEffect(() => {
        if (isOpen) {
            Promise.all([
                fetchRooms(),
                fetchReservedSlots(selectedRoom, dayIndex),
            ]).then(() => setLoading(false));
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const timeInputClassNames = {
        base: "flex flex-col gap-1.5",
        label: "text-base font-bold text-ink-muted",
        mainWrapper: "flex flex-col gap-1.5",
        inputWrapper: "flex min-h-[54px] w-full items-center justify-between rounded-xl border-[1.5px] border-sage-field bg-white px-3.5",
        input: "flex text-lg font-semibold tabular-nums text-ink",
        segment: "rounded-sm px-0.5 focus:bg-brand-soft focus:outline-hidden",
        errorMessage: "alert-err mt-1 text-[15px]",
    };

    return (
        <ModalShell
            title="Administración de reservas fijas"
            subtitle="Horarios que se repiten todas las semanas."
            icon={CalendarClock}
            loading={loadingReserves}
            onClose={onClose}
            maxWidth="sm:max-w-[680px]"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <section className="flex flex-col gap-3">
                    <h3 className="step"><span className="step-num">1</span>Día de la semana</h3>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2">
                        {daysOfWeek.map((d, index) => (
                            <button
                                type="button"
                                key={d}
                                aria-pressed={dayIndex === index}
                                onClick={() => {
                                    const selectedDayIndex = daysOfWeek.indexOf(d);
                                    setDayIndex(selectedDayIndex);
                                    setReservedSlots([]);
                                    fetchReservedSlots(
                                        selectedRoom,
                                        selectedDayIndex
                                    );
                                }}
                                className={`chip px-2 ${dayIndex === index ? "chip-on" : ""}`}
                            >
                                {d}
                            </button>
                        ))}
                    </div>
                </section>

                <section className="flex flex-col gap-3">
                    <h3 className="step"><span className="step-num">2</span>Consultorio</h3>
                    <div className="flex flex-wrap gap-2">
                        {rooms.map((c) => (
                            <button
                                type="button"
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

                <section className="flex flex-col gap-2.5 rounded-[18px] border-[1.5px] border-sage-line p-4 sm:p-[18px]">
                    <h3 className="m-0 mb-1 text-lg font-extrabold">
                        {`Horarios reservados · ${daysOfWeek[dayIndex]}, Consultorio ${selectedRoom}`}
                    </h3>
                    <div className={`flex flex-col gap-2.5 ${reserving ? "max-h-48 overflow-y-auto" : ""}`}>
                        {reservedSlots.length > 0 ? (
                            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                                {reservedSlots.map((slot) => {
                                    const startTime = new Date();
                                    startTime.setHours(slot.startTime[0]);
                                    startTime.setMinutes(slot.startTime[1]);

                                    const endTime = new Date();
                                    endTime.setHours(slot.endTime[0]);
                                    endTime.setMinutes(slot.endTime[1]);

                                    return (
                                        <li
                                            key={slot.startTime.toString()}
                                            className="flex min-h-[64px] flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-[14px] bg-sage-bg py-2 pl-4 pr-2"
                                        >
                                            <span className="flex items-center gap-2 whitespace-nowrap text-lg font-extrabold tabular-nums sm:gap-2.5 sm:text-xl">
                                                <Clock className="h-[22px] w-[22px] text-brand" aria-hidden="true"/>
                                                {formatTime(startTime)} – {formatTime(endTime)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleCancel(
                                                        slot.roomId,
                                                        dayIndex,
                                                        formatTime(
                                                            startTime
                                                        )
                                                    )
                                                }
                                                className="btn-danger btn-sm whitespace-nowrap px-3"
                                            >
                                                {loading && <Spinner/>}
                                                {!loading ? "Eliminar hora" : ""}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        ) : (
                            <p className="m-0 py-2 text-base text-ink-muted">
                                No hay horarios reservados.
                            </p>
                        )}
                    </div>
                </section>

                {reserving && (
                    <section className="flex flex-col gap-4 rounded-[18px] bg-brand-softer p-4 sm:p-[18px]">
                        <h3 className="m-0 flex items-center gap-2.5 text-lg font-extrabold text-brand-ink">
                            <Plus className="h-[22px] w-[22px]" strokeWidth={2.4} aria-hidden="true"/>
                            Agregar reserva
                        </h3>
                        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5">
                            <TimeInput
                                label="Hora de inicio"
                                value={startHour}
                                onChange={(e) => {
                                    handleTimeChange(e, setStartHour);
                                }}
                                endContent={(
                                    <Clock className="h-5 w-5 text-ink-muted" aria-hidden="true"/>
                                )}
                                description="Entre las 07:00 y las 22:00"
                                hourCycle={24}
                                minValue={new Time(7)}
                                maxValue={new Time(22)}
                                errorMessage={(validationResult) => {
                                    if (validationResult.isInvalid) {
                                        setInputsCorrect(false);
                                        return startHour.hour > 22
                                            ? "El valor ingresado debe ser menor/igual a las 22 horas."
                                            : "El valor ingresado debe ser mayor/igual a las 7 horas."
                                    }
                                    setInputsCorrect(true);
                                }}
                                classNames={{...timeInputClassNames, description: "field-hint"}}
                            />
                            <TimeInput
                                label="Hora de fin"
                                value={endHour}
                                onChange={(e) => {
                                    handleTimeChange(e, setEndHour);
                                }}
                                endContent={(
                                    <Clock className="h-5 w-5 text-ink-muted" aria-hidden="true"/>
                                )}
                                description="Entre las 08:00 y las 23:00"
                                hourCycle={24}
                                minValue={new Time(8)}
                                maxValue={new Time(23)}
                                errorMessage={(validationResult) => {
                                    if (validationResult.isInvalid) {
                                        setInputsCorrect(false);
                                        return startHour.hour > 23
                                            ? "El valor ingresado debe ser menor/igual a las 23 horas."
                                            : "El valor ingresado debe ser mayor/igual a las 8 horas."
                                    }
                                    setInputsCorrect(true);
                                }}
                                classNames={{...timeInputClassNames, description: "field-hint"}}
                            />
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                            <button
                                type="button"
                                className="btn-secondary flex-[1_1_140px]"
                                onClick={() => setReserving(false)}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={!inputsCorrect}
                                className="btn-primary flex-[1_1_200px]"
                            >
                                {loading && <Spinner/>}
                                {!loading ? "Reservar" : "Procesando..."}
                            </button>
                        </div>
                    </section>
                )}
            </form>
            {
                !reserving && (
                    <button
                        type="button"
                        className="btn-outline self-start"
                        onClick={() => setReserving(true)}
                    >
                        <Plus className="h-[22px] w-[22px]" strokeWidth={2.4} aria-hidden="true"/>
                        Agregar reserva
                    </button>
                )
            }
            {
                status && (
                    statusType === "warning" ? (
                        <div role="status" className="flex items-start gap-2.5 rounded-2xl bg-mine-soft px-4 py-3.5 text-base font-semibold text-mine-ink">
                            <TriangleAlert className="mt-0.5 h-[22px] w-[22px] shrink-0" aria-hidden="true"/>
                            <span>{status}</span>
                        </div>
                    ) : (
                        <Alert type={statusType === "success" ? "ok" : "error"}>{status}</Alert>
                    )
                )
            }
        </ModalShell>
    );
};

export default FixedReserveModal;
