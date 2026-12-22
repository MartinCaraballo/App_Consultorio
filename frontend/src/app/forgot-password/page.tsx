'use client'

import {FormEvent, use, useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import axiosInstance from "@/utils/axios_instance";
import AuthLayout from "@/app/components/ui/auth-layout";
import Alert from "@/app/components/ui/alert";
import Spinner from "@/app/components/ui/spinner";
import {Mail} from "lucide-react";

const ForgotPasswordPage = ({searchParams: searchParamsPromise}: {searchParams: Promise<{ token: string }>}) => {
    const searchParams = use(searchParamsPromise);
    const router = useRouter();

    const [loading, setLoading] = useState(false);

    const [email, setEmail] = useState("");
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

    const [newPassword, setNewPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [passwordError, setPasswordError] = useState<string | null>(null);

    useEffect(() => {
        if (searchParams.token) {
            setIsModalOpen(true);
        }
    }, [searchParams.token]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);

        axiosInstance.post('/user/reset-password', { email })
            .then(() => {
                setSuccessMessage("Email de recuperación enviado con éxito!");
                setEmail("");
            })
            .catch(() => setErrorMessage("Error al enviar el correo de recuperación, intente nuevamente más tarde."))
            .finally(() => {
                setLoading(false);
                setTimeout(() => {
                        setIsModalOpen(false);
                        setSuccessMessage(null);
                        setErrorMessage(null);
                    }, 3000
                );
            });
    };

    const handlePasswordReset = async (e: FormEvent) => {
        e.preventDefault();

        if (newPassword !== confirmPassword) {
            setPasswordError("Las contraseñas no coinciden.");
            return;
        }

        setLoading(true);
        axiosInstance.post('/user/reset-password-token', { token: searchParams.token, newPassword: newPassword })
            .then(() => {
                setSuccessMessage("Contraseña cambiada con éxito!");
                setTimeout(() => router.push("/login"), 2000);
            })
            .catch((err) => {
                const status = err.response.status;

                if (status === 400) {
                    setErrorMessage("El token no es válido.")
                } else {
                    setErrorMessage("A ocurrido un error. Inténtelo más tarde.")
                }
            })
            .finally(() => {
                setLoading(false);
                setTimeout(() => {
                        setIsModalOpen(false);
                        setSuccessMessage(null);
                        setErrorMessage(null);
                    }, 3000
                );
            });
    };

    return (
        <>
            <AuthLayout>
                <div className="flex flex-col gap-[18px]">
                    <span className="grid h-[60px] w-[60px] place-items-center rounded-[18px] bg-brand-soft text-brand">
                        <Mail className="h-[30px] w-[30px]" aria-hidden="true"/>
                    </span>
                    <h1 className="page-title">Recuperación de contraseña</h1>
                    <p className="page-sub">Ingresá tu correo y te mandamos un enlace para crear una contraseña nueva.</p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
                        <label htmlFor="email" className="field-label">
                            Dirección de correo
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoComplete="email"
                                className="field-input"
                                placeholder="Ingresá tu correo"
                            />
                        </label>

                        <button type="submit" className="btn-primary min-h-[58px] text-lg">
                            {loading && <Spinner/>}
                            Enviar correo de recuperación
                        </button>
                    </form>
                    {successMessage && <Alert type="ok">{successMessage}</Alert>}
                    {errorMessage && <Alert type="error">{errorMessage}</Alert>}
                </div>
            </AuthLayout>
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 sm:items-center sm:p-6">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="reset-title"
                        className="flex w-full flex-col gap-[18px] rounded-t-3xl bg-white px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-6 shadow-[0_30px_70px_rgba(0,0,0,0.35)] sm:max-w-[500px] sm:rounded-3xl sm:p-7"
                    >
                        <div className="flex flex-col gap-1.5">
                            <h2 id="reset-title" className="m-0 text-[26px] font-extrabold tracking-tight">Reiniciá tu contraseña</h2>
                            <p className="m-0 text-base text-ink-muted">
                                Ingresá tu nueva contraseña para cambiarla.
                            </p>
                        </div>

                        <form className="flex flex-col gap-[18px]" onSubmit={handlePasswordReset}>
                            <label htmlFor="new-password" className="field-label">
                                Nueva contraseña
                                <input
                                    type="password"
                                    id="new-password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    autoComplete="new-password"
                                    className="field-input"
                                    placeholder="Ingresá la nueva contraseña"
                                />
                            </label>
                            <label htmlFor="confirm-password" className="field-label">
                                Confirmá la contraseña
                                <input
                                    type="password"
                                    id="confirm-password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    autoComplete="new-password"
                                    className="field-input"
                                    placeholder="Repetí la nueva contraseña"
                                />
                            </label>

                            {passwordError && <Alert type="error">{passwordError}</Alert>}
                            {successMessage && <Alert type="ok">{successMessage}</Alert>}
                            {errorMessage && <Alert type="error">{errorMessage}</Alert>}

                            <div className="flex flex-wrap gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="btn-secondary flex-[1_1_140px]"
                                >
                                    Cerrar
                                </button>
                                <button type="submit" className="btn-primary flex-[1_1_200px]">
                                    {loading && <Spinner/>}
                                    Reiniciar contraseña
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

export default ForgotPasswordPage;
