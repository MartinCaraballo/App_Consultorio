import React, { useState } from "react";
import ResultModal from "@/app/components/Modals/reserve-result-modal";
import axiosInstance from "@/utils/axios_instance";
import LoadingComponent from "../loading/loading";
import ModalShell from "@/app/components/ui/modal-shell";
import { CalendarCheck, Clock } from "lucide-react";

interface ConfirmReserveModalProps {
    isOpen: boolean;
    onClose: () => void;
    hoursToReserve: string[];
    selectedDayDate: string;
    selectedRoomId: number;
    clearHoursToReserve: () => void;
    updateReserveCards: () => void;
}

const ConfirmReserveModal: React.FC<ConfirmReserveModalProps> = (
    props: ConfirmReserveModalProps
) => {

    const [showResultModal, setShowResultModal] = useState(false);
    const [resultType, setResultType] = useState<"success" | "error">("success");
    const [resultMessage, setResultMessage] = useState("");
    const [confirmDisabled, setConfirmDisabled] = useState(false);
    const [loading, setLoading] = useState(false);

    const formatTime = (timeString: string): string => {
        const [hour, minute] = timeString.split(":").map(Number);
        const plusHour = hour + 1;
        return `${plusHour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
    };

    const createReservePayload = () => {
        return props.hoursToReserve.map((hour) => {
            const [startHour, startMinute] = hour.split(":").map(Number);
            const startTime = `${startHour.toString().padStart(2, "0")}:${startMinute.toString().padStart(2, "0")}`;
            return {
                roomId: props.selectedRoomId,
                startTime,
                reserveDate: props.selectedDayDate,
            };
        });
    };

    const postReserves = async () => {
        setLoading(true);
        setConfirmDisabled(true);
        const reservesPayload = createReservePayload();
        axiosInstance
            .post("/reserve", reservesPayload)
            .then(() => {
                setResultMessage("¡Tu reserva ha sido realizada con éxito!");
                setResultType("success");
                props.clearHoursToReserve();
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
                setConfirmDisabled(false);
                props.updateReserveCards();
                setShowResultModal(true);
            });
    };

    if (!props.isOpen) return null;

    const [year, month, day] = props.selectedDayDate.split("-");
    const hoursCount = props.hoursToReserve.length;

    return (
        <>
            <ModalShell
                title="Confirmar reserva"
                subtitle="Revisá los datos antes de confirmar."
                icon={CalendarCheck}
                onClose={props.onClose}
                maxWidth="sm:max-w-[560px]"
                footer={
                    <>
                        <button onClick={props.onClose} className="btn-secondary flex-1 sm:flex-none">
                            Cancelar
                        </button>
                        <button
                            onClick={postReserves}
                            disabled={confirmDisabled}
                            className="btn-primary flex-1 sm:min-w-[240px] sm:flex-none"
                        >
                            Confirmar reserva
                        </button>
                    </>
                }
            >
                {loading && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center">
                        <LoadingComponent />
                    </div>
                )}

                <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-2.5">
                    <div className="flex flex-col gap-1 rounded-2xl bg-sage-bg px-[18px] py-4">
                        <span className="text-[15px] font-bold text-ink-muted">Día</span>
                        <span className="text-xl font-extrabold">{`${day}/${month}/${year}`}</span>
                    </div>
                    <div className="flex flex-col gap-1 rounded-2xl bg-sage-bg px-[18px] py-4">
                        <span className="text-[15px] font-bold text-ink-muted">Consultorio</span>
                        <span className="text-xl font-extrabold">{`Consultorio ${props.selectedRoomId}`}</span>
                    </div>
                </div>

                <div className="flex flex-col gap-3">
                    <h3 className="step justify-between">
                        Horas elegidas
                        <span className="rounded-full bg-brand-soft px-3 py-1 text-[15px] text-brand-ink">
                            {hoursCount === 1 ? "1 hora" : `${hoursCount} horas`}
                        </span>
                    </h3>
                    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2.5 p-0">
                        {props.hoursToReserve.map((hour, index) => (
                            <li
                                key={index}
                                className="flex min-h-[60px] items-center gap-3 rounded-[14px] border-2 border-brand bg-white px-4"
                            >
                                <Clock className="h-[22px] w-[22px] text-brand" aria-hidden="true"/>
                                <span className="text-xl font-extrabold tabular-nums">{`${hour} – ${formatTime(hour)}`}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </ModalShell>

            <ResultModal
                isOpen={showResultModal}
                onClose={() => {
                    setShowResultModal(false);
                    props.onClose();
                }}
                message={resultMessage}
                type={resultType}
            />
        </>
    );
};

export default ConfirmReserveModal;
