import React, {useState} from "react";
import axiosInstance from "@/utils/axios_instance";
import Link from "next/link";
import ModalShell from "@/app/components/ui/modal-shell";
import Alert from "@/app/components/ui/alert";
import InitialsAvatar from "@/app/components/ui/initials-avatar";
import { Trash2, Users } from "lucide-react";

interface UserManagementModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const UserManagementModal: React.FC<UserManagementModalProps> = ({ isOpen, onClose }) => {
    const [adminUsers, setAdminUsers] = React.useState<User[]>([]);
    const [regularUsers, setRegularUsers] = React.useState<User[]>([]);

    const [showMessage, setShowMessage] = React.useState(false);
    const [statusMessage, setStatusMessage] = React.useState("");
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        if (isOpen) {
            setLoading(true);
            fetchUsers();
        }
    }, [isOpen]);

    async function fetchAdminUsers() {
        axiosInstance
            .get("/admin/admin-users")
            .then((res) => setAdminUsers(res.data));
    }

    async function fetchRegularUsers() {
        axiosInstance
            .get("/admin/regular-users")
            .then((res) => setRegularUsers(res.data));
    }

    async function fetchUsers() {
        Promise.all([fetchAdminUsers(), fetchRegularUsers()]).then(() =>
            setLoading(false)
        );
    }

    async function removeAdmin(adminEmail: string) {
        axiosInstance
            .delete(`/admin/${adminEmail}`)
            .then(() => {
                setShowMessage(true);
                setStatusMessage(
                    `El usuario con el correo ${adminEmail} fue eliminado de la lista de Admins con éxito.`
                );
            })
            .catch(() => {
                setShowMessage(true);
                setStatusMessage("Error al intentar realizar la operación.");
            })
            .finally(() => {
                fetchUsers();
                setTimeout(() => setShowMessage(false), 2000);
            });
    }

    async function makeAdmin(user: User) {
        axiosInstance
            .post("/admin", { email: user.email })
            .then(() => {
                setShowMessage(true);
                setStatusMessage(
                    `El usuario ${user.name} ${user.lastName} fue agregado al grupo de Admins con éxito.`
                );
            })
            .catch(() => {
                setShowMessage(true);
                setStatusMessage(`Error al intentar realizar la operación.`);
            })
            .finally(() => {
                setTimeout(() => setShowMessage(false), 2000);
                fetchUsers();
            });
    }

    async function removeRegularUser(userEmail: string) {
        axiosInstance
            .delete(`/admin/user/${userEmail}`)
            .then(() => {
                setShowMessage(true);
                setStatusMessage(
                    `El usuario con el correo ${userEmail} fue eliminado de la lista de Admins con éxito.`
                );
            })
            .catch(() => {
                setShowMessage(true);
                setStatusMessage("Error al intentar realizar la operación.");
            })
            .finally(() => {
                fetchUsers();
                setTimeout(() => setShowMessage(false), 2000);
            });
    }

    async function changeUserCanMakeFixedReserve(userEmail: string, newValue: boolean) {
        setLoading(true);
        axiosInstance
            .put(`/admin/change-user-can-make-fixed-reserves/${userEmail}?newValue=${newValue}`)
            .then(() => {
                setShowMessage(true);
                setStatusMessage(`El usuario ahora ${newValue ? "puede" : "no puede"} hacer reservas fijas con éxito.`);
            })
            .catch(() => {
                setShowMessage(true);
                setStatusMessage("Error al intentar realizar la operación.");
            })
            .finally(() => {
                fetchUsers();
                setTimeout(() => setShowMessage(false), 2000);
                setLoading(false);
            });
    }

    if (!isOpen) return null;

    const smallBtn = "btn btn-sm border-sage-field bg-white px-3.5 text-[15px] text-ink hover:bg-sage-panel";

    return (
        <ModalShell
            title="Gestión de usuarios"
            subtitle="Administradores, permisos y datos de cada persona."
            icon={Users}
            tone="admin"
            loading={loading}
            onClose={onClose}
            maxWidth="sm:max-w-[1040px]"
        >
            <section className="flex flex-col gap-2.5">
                <h3 className="step">
                    Administradores
                    <span className="rounded-full bg-sage-close px-2.5 py-0.5 text-sm text-ink-muted">{adminUsers.length}</span>
                </h3>
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                    {adminUsers.map((user) => (
                        <li
                            key={user.email}
                            className="flex flex-wrap items-center gap-x-3.5 gap-y-3 rounded-2xl border-[1.5px] border-sage-line p-3.5"
                        >
                            <div className="flex min-w-0 flex-[1_1_240px] items-center gap-3.5">
                                <InitialsAvatar name={user.name} lastName={user.lastName} admin/>
                                <div className="flex min-w-0 flex-col gap-0.5">
                                    <span className="text-lg font-extrabold">{user.name} {user.lastName}</span>
                                    <span className="break-all text-[15px] text-ink-muted">{user.email}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => removeAdmin(user.email)}
                                className={`${smallBtn} w-full sm:w-auto`}
                            >
                                Quitar admin
                            </button>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="flex flex-col gap-2.5">
                <h3 className="step">
                    Usuarios regulares
                    <span className="rounded-full bg-sage-close px-2.5 py-0.5 text-sm text-ink-muted">{regularUsers.length}</span>
                </h3>
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                    {regularUsers.map((user) => (
                        <li
                            key={user.email}
                            className="flex flex-wrap items-center gap-x-3.5 min-[68.75rem]:flex-nowrap gap-y-3 rounded-2xl border-[1.5px] border-sage-line p-3.5"
                        >
                            <div className="flex min-w-0 flex-[1_1_240px] items-center gap-3.5">
                                <InitialsAvatar name={user.name} lastName={user.lastName}/>
                                <div className="flex min-w-0 flex-col gap-1">
                                    <span className="text-lg font-extrabold">{user.name} {user.lastName}</span>
                                    <span className="break-all text-[15px] text-ink-muted">{user.email}</span>
                                    {user.canMakeFixedReserve && (
                                        <span className="self-start rounded-full bg-brand-soft px-2.5 py-0.5 text-[13px] font-bold text-brand-ink">
                                            Puede hacer reservas fijas
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="flex w-full flex-wrap gap-2 min-[68.75rem]:w-auto min-[68.75rem]:shrink-0 min-[68.75rem]:flex-nowrap">
                                <Link
                                    href={{
                                        pathname: '/user-data',
                                        query: { userEmail: `${user.email}`},
                                    }}
                                    className="btn btn-sm flex-[1_1_100%] border-brand bg-white px-3.5 text-[15px] text-brand no-underline hover:bg-brand-soft sm:flex-auto min-[68.75rem]:flex-none"
                                >
                                    Ver información
                                </Link>
                                <button
                                    onClick={() => changeUserCanMakeFixedReserve(user.email, !user.canMakeFixedReserve)}
                                    className={`${smallBtn} flex-[1_1_100%] sm:flex-auto min-[68.75rem]:flex-none`}
                                >
                                    {user.canMakeFixedReserve ? "Deshabilitar reservas fijas" : "Habilitar reservas fijas"}
                                </button>
                                <button
                                    onClick={() => makeAdmin(user)}
                                    className={`${smallBtn} flex-1 sm:flex-auto min-[68.75rem]:flex-none`}
                                >
                                    Hacer admin
                                </button>
                                <button
                                    onClick={() =>
                                        removeRegularUser(user.email)
                                    }
                                    aria-label={`Eliminar usuario ${user.name} ${user.lastName}`}
                                    title="Eliminar usuario"
                                    className="btn btn-sm w-[46px] shrink-0 border-danger bg-white px-0 text-danger hover:bg-danger-soft"
                                >
                                    <Trash2 className="h-5 w-5" aria-hidden="true"/>
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
            {showMessage && (
                <Alert type={statusMessage.includes("éxito") ? "ok" : "error"}>{statusMessage}</Alert>
            )}
        </ModalShell>
    );
};

export default UserManagementModal;
