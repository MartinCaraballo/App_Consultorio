'use client';
import { useRouter } from 'next/navigation';
import AuthLayout from "@/app/components/ui/auth-layout";

export default function Home() {
    const router = useRouter();

    return (
        <AuthLayout>
            <div className="flex flex-col gap-[18px]">
                <h1 className="page-title">¡Hola!</h1>
                <p className="page-sub mb-2">¿Ya tenés cuenta? Iniciá sesión. Si es tu primera vez, registrate.</p>
                <button
                    className="btn-primary min-h-[60px] text-[19px]"
                    onClick={() => {
                        router.push("/login")
                    }}>
                    Iniciar sesión
                </button>
                <div aria-hidden="true" className="flex items-center gap-3.5 text-base font-semibold text-ink-soft">
                    <span className="h-px flex-1 bg-[#D3DBD5]"/>o<span className="h-px flex-1 bg-[#D3DBD5]"/>
                </div>
                <button
                    className="btn-outline min-h-[60px] text-[19px] font-extrabold"
                    onClick={() => {
                        router.push("/register")
                    }}>
                    Registrarse
                </button>
            </div>
        </AuthLayout>
    );
}
