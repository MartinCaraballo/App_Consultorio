import React, { useState } from "react";
import axiosInstance from "@/utils/axios_instance";
import ModalShell from "@/app/components/ui/modal-shell";
import Alert from "@/app/components/ui/alert";
import InitialsAvatar from "@/app/components/ui/initials-avatar";
import { UserCheck } from "lucide-react";

interface ApprovalModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const ApprovalModal: React.FC<ApprovalModalProps> = ({ isOpen, onClose }) => {
    const [unauthorizedUsers, setUnauthorizedUsers] = React.useState<User[]>(
        []
    );
    const [showMessage, setShowMessage] = React.useState(false);
    const [statusMessage, setStatusMessage] = React.useState("");
    const [loading, setLoading] = useState(true);

    // Fetch unauthorized users only when the modal is opened
    React.useEffect(() => {
        if (isOpen) {
            fetchUnauthorizedUsers();
        }
    }, [isOpen]);

    if (!isOpen) return null;

    async function fetchUnauthorizedUsers() {
        setUnauthorizedUsers([]);
        setLoading(true);

        axiosInstance
            .get("/admin/unauthorized-users")
            .then((res) => setUnauthorizedUsers(res.data))
            .catch((e) => console.error(e))
            .finally(() => setLoading(false));
    }

    async function acceptUser(
        userEmail: string,
        name: string,
        lastName: string
    ) {
        axiosInstance
            .put(`/admin/accept-user/${userEmail}`)
            .then(() => {
                setStatusMessage(
                    `Usuario ${name} ${lastName} autorizado con éxito.`
                );
                setShowMessage(true);
                fetchUnauthorizedUsers();
            })
            .catch(() => {
                setStatusMessage(
                    "Error al intentar rechazar el usuario. Inténtelo de nuevo."
                );
                setShowMessage(true);
            });

        setTimeout(() => setShowMessage(false), 2000);
    }

    async function rejectUser(
        userEmail: string,
        name: string,
        lastName: string
    ) {
        axiosInstance
            .put(`/admin/reject-user/${userEmail}`)
            .then(() => {
                setStatusMessage(
                    `Usuario ${name} ${lastName} rechazado con éxito.`
                );
                setShowMessage(true);
                fetchUnauthorizedUsers();
            })
            .catch(() => {
                setStatusMessage(
                    "Error al intentar rechazar el usuario. Inténtelo de nuevo."
                );
                setShowMessage(true);
            });

        setTimeout(() => setShowMessage(false), 2000);
    }

    return (
        <ModalShell
            title="Autorizar usuarios"
            subtitle="Personas que se registraron y esperan tu aprobación."
            icon={UserCheck}
            tone="admin"
            loading={loading}
            onClose={onClose}
            maxWidth="sm:max-w-[640px]"
        >
            {unauthorizedUsers.length > 0 ? (
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                    {unauthorizedUsers.map((user) => (
                        <li
                            key={user.email}
                            className="flex flex-wrap items-center gap-x-3.5 gap-y-3 rounded-2xl border-[1.5px] border-sage-line p-3.5"
                        >
                            <InitialsAvatar name={user.name} lastName={user.lastName}/>
                            <div className="flex min-w-0 flex-[1_1_200px] flex-col gap-0.5">
                                <span className="text-lg font-extrabold">{`${user.name} ${user.lastName}`}</span>
                                <span className="break-all text-[15px] text-ink-muted">{user.email}</span>
                            </div>
                            <div className="flex w-full gap-2 sm:w-auto">
                                <button
                                    onClick={() =>
                                        rejectUser(
                                            user.email,
                                            user.name,
                                            user.lastName
                                        )
                                    }
                                    className="btn-danger btn-sm flex-1 sm:flex-none"
                                >
                                    Rechazar
                                </button>
                                <button
                                    onClick={() =>
                                        acceptUser(
                                            user.email,
                                            user.name,
                                            user.lastName
                                        )
                                    }
                                    className="btn-primary btn-sm flex-1 px-5 sm:flex-none"
                                >
                                    Aprobar
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="m-0 rounded-2xl bg-sage-bg px-5 py-6 text-center text-lg text-ink-muted">
                    No hay usuarios esperando autorización.
                </p>
            )}
            {showMessage && (
                <Alert type={statusMessage.includes("éxito") ? "ok" : "error"}>{statusMessage}</Alert>
            )}
        </ModalShell>
    );
};

export default ApprovalModal;
