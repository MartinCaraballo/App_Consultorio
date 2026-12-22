'use client'
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ChartColumn, Clock, DoorClosed, User } from "lucide-react";

const links = [
    { href: "/reserve", key: "reserve", label: "Reservar", Icon: Clock },
    { href: "/reserved-hours", key: "reserved-hours", label: "Mis reservas", Icon: CalendarDays },
    { href: "/hour-panel", key: "hour-panel", label: "Panel de horas", Icon: ChartColumn },
    { href: "/profile", key: "profile", label: "Mi perfil", Icon: User },
];

export default function NavigationBar() {
    const pathname = usePathname().split('/')[1];

    if (pathname === 'login' || pathname === 'register' || pathname === '' || pathname === 'forgot-password') {
        return null;
    }

    return (
        <>
            {/* Encabezado: marca + menú (en computadora) */}
            <header className="border-b border-sage-line bg-white">
                <div className="mx-auto flex min-h-[56px] w-full max-w-[1180px] items-center justify-between gap-4 px-4 sm:min-h-[68px] sm:px-6 md:min-h-[76px]">
                    <Link href="/reserve" className="flex items-center gap-3 text-ink no-underline hover:text-ink">
                        <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-brand text-white sm:h-10 sm:w-10">
                            <DoorClosed className="h-[22px] w-[22px]" aria-hidden="true"/>
                        </span>
                        <span className="text-[17px] sm:text-[19px] font-extrabold tracking-tight">Consultorio Ituzaingó</span>
                    </Link>
                    <nav aria-label="Secciones" className="hidden gap-1.5 md:flex">
                        {links.map(({ href, key, label, Icon }) => {
                            const active = pathname === key;
                            return (
                                <Link
                                    key={key}
                                    href={href}
                                    aria-current={active ? "page" : undefined}
                                    className={`flex min-h-[48px] items-center gap-2.5 rounded-xl px-4 text-base font-semibold no-underline transition-colors ${
                                        active
                                            ? "bg-brand-soft text-brand hover:text-brand"
                                            : "text-ink-muted hover:bg-sage-hover hover:text-ink"
                                    }`}
                                >
                                    <Icon className="h-[22px] w-[22px]" aria-hidden="true"/>
                                    {label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </header>

            {/* Menú inferior (celular y tablet) */}
            <nav
                aria-label="Secciones"
                className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-sage-line bg-white px-1 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1.5 md:hidden"
            >
                {links.map(({ href, key, label, Icon }) => {
                    const active = pathname === key;
                    return (
                        <Link
                            key={key}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-h-[50px] flex-1 flex-col items-center justify-center gap-0.5 sm:min-h-[58px] sm:gap-1 rounded-xl px-0.5 text-center text-[11.5px] sm:text-[12.5px] font-semibold no-underline ${
                                active ? "bg-brand-soft text-brand hover:text-brand" : "text-ink-muted hover:text-ink"
                            }`}
                        >
                            <Icon className="h-[22px] w-[22px]" aria-hidden="true"/>
                            {label}
                        </Link>
                    );
                })}
            </nav>
        </>
    );
}
