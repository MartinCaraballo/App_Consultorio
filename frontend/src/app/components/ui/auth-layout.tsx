import React from "react";
import { DoorClosed } from "lucide-react";

/** Pantallas de acceso: panel de marca a la izquierda (arriba en el celular) y contenido a la derecha. */
export default function AuthLayout({ children, maxWidth = "max-w-[420px]" }: { children: React.ReactNode; maxWidth?: string }) {
    return (
        <main className="flex min-h-screen flex-col bg-sage-bg md:flex-row">
            <div className="flex flex-col justify-between gap-8 bg-brand px-5 py-5 text-white md:w-[44%] md:max-w-[620px] md:p-12">
                <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-brand">
                        <DoorClosed className="h-6 w-6" aria-hidden="true"/>
                    </span>
                    <span className="text-[21px] font-extrabold">Consultorio Ituzaingó</span>
                </div>
                <div className="hidden flex-col gap-[18px] md:flex">
                    <div aria-hidden="true" className="flex gap-3">
                        <span className="h-[84px] w-14 rounded-[10px] border-2 border-[#7FC4B2]"/>
                        <span className="h-[84px] w-14 rounded-[10px] bg-white"/>
                        <span className="h-[84px] w-14 rounded-[10px] border-2 border-[#7FC4B2]"/>
                    </div>
                    <span className="max-w-[460px] text-[52px] font-extrabold leading-[1.05] tracking-tight">
                        Reservas de consultorios
                    </span>
                </div>
            </div>
            <div className="flex flex-1 items-start justify-center px-5 pb-10 pt-7 md:items-center md:px-6 md:py-12">
                <div className={`w-full ${maxWidth}`}>{children}</div>
            </div>
        </main>
    );
}
