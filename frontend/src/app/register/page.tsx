"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import axiosInstance from "@/utils/axios_instance";
import AuthLayout from "@/app/components/ui/auth-layout";
import Alert from "@/app/components/ui/alert";
import Spinner from "@/app/components/ui/spinner";

export default function RegisterPage() {
    const router = useRouter();
    const [error, setError] = useState<string | undefined>(undefined);
    const phoneRegex = /^09\d{7}$/;
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError(undefined);

        const formData = new FormData(event.currentTarget);
        const email = formData.get("email");
        const password = formData.get("password");
        const confirmPassword = formData.get("confirm-password");
        const name = formData.get("name");
        const lastName = formData.get("lastname");
        const phoneNumber = formData.get("phone-number");

        if (password != confirmPassword) {
            setError("Las contraseñas no coinciden");
            return;
        }

        if (!phoneRegex.test(phoneNumber as string)) {
            setError("El número de teléfono no es válido");
            return;
        }

        axiosInstance
            .post("/auth/register", {
                email,
                password,
                name,
                lastName,
                phoneNumber,
            })
            .then(() => {
                router.replace("/login");
            })
            .catch((err) => {
                const status = err.response.status;
                if (status === 400) {
                    setError("El correo ingresado no es correcto.");
                } else if (status === 401) {
                    setError("Ya existe un usuario con ese correo.");
                } else {
                    setError(
                        "Los datos ingresados coinciden con un usuario existente."
                    );
                }
            })
            .finally(() => {
                setLoading(false);
                setTimeout(() => setError(undefined), 3000);
            });
    }

    return (
        <AuthLayout maxWidth="max-w-[480px]">
            <form
                className="flex flex-col gap-4"
                onSubmit={handleSubmit}
                method="POST"
            >
                <h1 className="page-title mb-1.5">Crear una cuenta</h1>
                <div className="flex flex-wrap gap-3.5">
                <label htmlFor="name" className="field-label flex-[1_1_180px]">
                        Nombre
                        <input
                            id="name"
                            name="name"
                            type="text"
                            placeholder="Nombre"
                            autoComplete="given-name"
                            required
                            className="field-input"
                        />
                    </label>
                <label htmlFor="lastname" className="field-label flex-[1_1_180px]">
                        Apellido
                        <input
                            id="lastname"
                            name="lastname"
                            type="text"
                            placeholder="Apellido"
                            autoComplete="family-name"
                            required
                            className="field-input"
                        />
                    </label>
                </div>
                <label htmlFor="phone-number" className="field-label">
                    Número de teléfono
                    <input
                        id="phone-number"
                        name="phone-number"
                        type="number"
                        placeholder="091 234 567"
                        autoComplete="tel"
                        required
                        className="field-input"
                    />
                    <span className="field-hint">Celular que empiece con 09 (9 números)</span>
                </label>
                <label htmlFor="email" className="field-label">
                    Correo electrónico
                    <input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="ejemplo@dominio.com"
                        autoComplete="email"
                        required
                        className="field-input"
                    />
                </label>
                <label htmlFor="password" className="field-label">
                    Contraseña
                    <input
                        id="password"
                        name="password"
                        type="password"
                        placeholder="Contraseña"
                        autoComplete="new-password"
                        required
                        className="field-input"
                    />
                </label>
                <label htmlFor="confirm-password" className="field-label">
                    Confirmar contraseña
                    <input
                        id="confirm-password"
                        name="confirm-password"
                        type="password"
                        placeholder="Repetí la contraseña"
                        autoComplete="new-password"
                        required
                        className="field-input"
                    />
                </label>
                {error && <Alert type="error">{error}</Alert>}
                <button type="submit" className="btn-primary mt-1 min-h-[58px] text-lg">
                    {loading && <Spinner/>}
                    {!loading ? "Registrarse" : "Procesando..."}
                </button>
            </form>
        </AuthLayout>
    );
}
