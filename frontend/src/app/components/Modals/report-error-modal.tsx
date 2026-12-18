import React, { useState } from "react";
import axiosInstance from "@/utils/axios_instance";
import ModalShell from "@/app/components/ui/modal-shell";
import Alert from "@/app/components/ui/alert";
import Spinner from "@/app/components/ui/spinner";
import { MessageSquareWarning } from "lucide-react";

interface ReportErrorModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ReportErrorModal: React.FC<ReportErrorModalProps> = ({
    isOpen,
    onClose,
}) => {
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [message, setMessage] = useState<string>("");
    const [messageType, setMessageType] = useState<"success" | "error" | "">(
        ""
    );
    const [loading, setLoading] = useState(false);

    async function sendErrorReport(message: string) {
        setLoading(true);

        axiosInstance
            .post("/user/report", { message: message })
            .then(() => {
                setMessage("Informe de error enviado exitosamente.");
                setMessageType("success");
                setErrorMessage("");
            })
            .catch(() => {
                setMessage(
                    "Ha ocurrido un error al intentar enviar el reporte, inténtelo de nuevo más tarde."
                );
                setMessageType("error");
                setErrorMessage("");
            })
            .finally(() => setLoading(false));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (errorMessage.trim().length === 0) {
            setMessage("Error: El mensaje de error no puede estar vacío.");
            setMessageType("error");
            return;
        }

        sendErrorReport(errorMessage);
    };

    if (!isOpen) return null;

    return (
        <ModalShell
            title="Reportar un problema"
            subtitle="Contanos qué pasó y lo revisamos."
            icon={MessageSquareWarning}
            onClose={onClose}
            maxWidth="sm:max-w-[520px]"
            footer={
                <>
                    <button type="button" onClick={onClose} className="btn-secondary flex-1 sm:flex-none">
                        Cancelar
                    </button>
                    <button type="submit" form="report-error-form" className="btn-primary flex-1 sm:min-w-[200px] sm:flex-none">
                        {loading && <Spinner/>}
                        {!loading ? "Enviar" : "Procesando..."}
                    </button>
                </>
            }
        >
            <form id="report-error-form" onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
                <label htmlFor="error-message" className="field-label">
                    Descripción del problema
                    <textarea
                        id="error-message"
                        value={errorMessage}
                        onChange={(e) =>
                            setErrorMessage(e.target.value)
                        }
                        placeholder="Por ejemplo: quise reservar el jueves y me apareció un error."
                        className="field-input min-h-[140px] resize-y py-3 leading-relaxed"
                        rows={5}
                        required
                    />
                </label>
                {message && (
                    <Alert type={messageType === "success" ? "ok" : "error"}>{message}</Alert>
                )}
            </form>
        </ModalShell>
    );
};

export default ReportErrorModal;
