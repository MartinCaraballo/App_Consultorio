import React, { useState } from "react";
import axiosInstance from "@/utils/axios_instance";
import ModalShell from "@/app/components/ui/modal-shell";
import Alert from "@/app/components/ui/alert";
import Spinner from "@/app/components/ui/spinner";
import { Lock } from "lucide-react";

interface ChangePasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
    isOpen,
    onClose,
}) => {
    const [currentPassword, setCurrentPassword] = useState<string>("");
    const [newPassword, setNewPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [message, setMessage] = useState<string>("");
    const [messageType, setMessageType] = useState<"success" | "error" | "">(
        ""
    );
    const [loading, setLoading] = useState(false);

    async function changePassword() {
        setLoading(true);

        axiosInstance
            .post("/user/change-pass", {
                oldPassword: currentPassword,
                newPassword: newPassword,
            })
            .then(() => {
                setMessage("Cambio de contraseña exitoso.");
                setMessageType("success");
            })
            .catch((err) => {
                const status = err.response.status;
                if (status === 401) {
                    setMessage(
                        "La contraseña actual ingresada no es correcta."
                    );
                    setMessageType("error");
                } else {
                    setMessage(
                        "Ha ocurrido un error inesperado. Vuelva a intentarlo más tarde."
                    );
                    setMessageType("error");
                }
            })
            .finally(() => setLoading(false));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword === confirmPassword && currentPassword) {
            changePassword();
        } else {
            setMessage("Error: Las contraseñas no coinciden.");
            setMessageType("error");
        }
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
    };

    if (!isOpen) return null;

    return (
        <ModalShell
            title="Cambiar contraseña"
            subtitle="Escribí la actual y después la nueva dos veces."
            icon={Lock}
            onClose={onClose}
            maxWidth="sm:max-w-[520px]"
            footer={
                <>
                    <button type="button" onClick={onClose} className="btn-secondary flex-1 sm:flex-none">
                        Cancelar
                    </button>
                    <button type="submit" form="change-password-form" className="btn-primary flex-1 sm:min-w-[200px] sm:flex-none">
                        {loading && <Spinner/>}
                        {!loading ? "Cambiar" : "Procesando..."}
                    </button>
                </>
            }
        >
            <form id="change-password-form" onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
                <label htmlFor="current-password" className="field-label">
                    Contraseña actual
                    <input
                        type="password"
                        id="current-password"
                        autoComplete="current-password"
                        className="field-input"
                        value={currentPassword}
                        onChange={(e) =>
                            setCurrentPassword(e.target.value)
                        }
                        required
                    />
                </label>
                <div className="h-px bg-sage-line2"/>
                <label htmlFor="new-password" className="field-label">
                    Nueva contraseña
                    <input
                        type="password"
                        id="new-password"
                        autoComplete="new-password"
                        className="field-input"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                    />
                </label>
                <label htmlFor="confirm-password" className="field-label">
                    Confirmar nueva contraseña
                    <input
                        type="password"
                        id="confirm-password"
                        autoComplete="new-password"
                        className="field-input"
                        value={confirmPassword}
                        onChange={(e) =>
                            setConfirmPassword(e.target.value)
                        }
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

export default ChangePasswordModal;
