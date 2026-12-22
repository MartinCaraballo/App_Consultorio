"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axiosInstance from "@/utils/axios_instance";
import AuthLayout from "@/app/components/ui/auth-layout";
import Alert from "@/app/components/ui/alert";
import Spinner from "@/app/components/ui/spinner";

export default function LoginPage() {
    const router = useRouter();
    const [error, setError] = useState<string | undefined>(undefined);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError(undefined);

        const formData = new FormData(event.currentTarget);
        const email = formData.get("email");
        const password = formData.get("password");

        axiosInstance
            .post("/auth/login", { email, password })
            .then(() => {
                router.push("/reserve");
            })
            .catch((err) => {
                const status = err.response.status;
                if (status === 401) {
                    setError("Este usuario no está autorizado.");
                } else if (status === 404) {
                    setError("Usuario o contraseña incorrectas.");
                } else {
                    setError("Error al iniciar sesión, inténtelo más tarde.");
                }
            })
            .finally(() => setLoading(false));
    }

    return (
        <AuthLayout>
            <form
                className="flex flex-col gap-[18px]"
                onSubmit={handleSubmit}
                method="POST"
            >
                <h1 className="page-title mb-1.5">Iniciá sesión en tu cuenta</h1>
                <label htmlFor="email" className="field-label">
                    Correo electrónico
                    <input
                        id="email"
                        name="email"
                        type="email"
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
                        autoComplete="current-password"
                        required
                        className="field-input"
                    />
                </label>
                <Link
                    href={"/forgot-password"}
                    className="-mt-1.5 flex min-h-[44px] items-center self-end text-base font-bold"
                >
                    ¿Olvidaste tu contraseña?
                </Link>
                {error && <Alert type="error">{error}</Alert>}
                <button type="submit" className="btn-primary min-h-[58px] text-lg">
                    {loading && <Spinner/>}
                    {!loading ? "Iniciar sesión" : "Procesando..."}
                </button>
                <p className="m-0 mt-2 text-center text-[17px] text-ink-muted">
                    ¿No estás registrado?
                    <Link
                        href="/register"
                        className="pl-1 font-bold"
                    >
                        Regístrate ahora!
                    </Link>
                </p>
            </form>
        </AuthLayout>
    );
}
