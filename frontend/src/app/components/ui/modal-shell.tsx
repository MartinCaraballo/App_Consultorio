'use client'
import React, { useEffect } from "react";
import type { LucideIcon } from "lucide-react";
import { X } from "lucide-react";

type Tone = "brand" | "admin";

type ModalShellProps = {
    title: string;
    subtitle?: string;
    icon: LucideIcon;
    tone?: Tone;
    onClose: () => void;
    loading?: boolean;
    footer?: React.ReactNode;
    maxWidth?: string; // clase de Tailwind, p. ej. "sm:max-w-xl"
    children: React.ReactNode;
};

/**
 * Ventana común del rediseño: encabezado con ícono, contenido y botones abajo.
 * En el celular se abre desde abajo y ocupa todo el ancho.
 */
export default function ModalShell({
    title,
    subtitle,
    icon: Icon,
    tone = "brand",
    onClose,
    loading = false,
    footer,
    maxWidth = "sm:max-w-xl",
    children,
}: ModalShellProps) {
    // Cerrar con la tecla Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    const iconTone = tone === "admin" ? "bg-mine-soft text-mine-ink" : "bg-brand-soft text-brand";

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 sm:items-center sm:p-6">
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
                className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_30px_70px_rgba(0,0,0,0.35)] sm:max-h-[90vh] sm:rounded-3xl ${maxWidth}`}
            >
                <span className="mx-auto mt-2.5 block h-[5px] w-11 rounded-full bg-sage-field sm:hidden" aria-hidden="true"/>
                <div className="flex items-start gap-3 border-b border-sage-line2 px-4 sm:gap-4 pb-4 pt-3.5 sm:px-7 sm:pb-5 sm:pt-6">
                    <span className={`grid h-11 w-11 sm:h-[52px] sm:w-[52px] shrink-0 place-items-center rounded-2xl ${iconTone}`}>
                        <Icon className="h-[26px] w-[26px]" aria-hidden="true"/>
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
                        <h2 id="modal-title" className="m-0 flex items-center gap-2 text-lg font-extrabold leading-tight tracking-tight sm:text-2xl">
                            {title}
                            {loading && (
                                <span
                                    className="h-5 w-5 animate-spin rounded-full border-[3px] border-brand/25 border-t-brand"
                                    role="status"
                                    aria-label="Cargando"
                                />
                            )}
                        </h2>
                        {subtitle && <p className="m-0 text-sm leading-snug sm:text-base text-ink-muted">{subtitle}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sage-close text-ink hover:bg-sage-line"
                    >
                        <X className="h-5 w-5" aria-hidden="true"/>
                    </button>
                </div>
                <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4 sm:gap-6 sm:px-7 sm:py-6">
                    {children}
                </div>
                {footer && (
                    <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-sage-line2 bg-sage-panel px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3.5 sm:px-7 sm:py-4">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
