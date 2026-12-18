'use client'
import React, { useEffect } from "react";
import { Check, CircleAlert } from "lucide-react";

type Props = {
    success: boolean;
    title: string;
    message: string;
    buttonLabel: string;
    onClose: () => void;
};

/** Aviso centrado de éxito o error, con un único botón. */
export default function ResultDialog({ success, title, message, buttonLabel, onClose }: Props) {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#17251F]/60 sm:items-center sm:p-6">
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="result-title"
                aria-describedby="result-message"
                className="flex w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_30px_70px_rgba(0,0,0,0.35)] sm:max-w-[460px] sm:rounded-3xl"
            >
                <div className="flex flex-col items-center gap-3.5 px-7 pb-7 pt-9 text-center">
                    <span
                        className={`grid h-[84px] w-[84px] place-items-center rounded-full ${
                            success
                                ? "bg-brand-soft text-brand shadow-[0_0_0_8px_#F1F8F5]"
                                : "bg-danger-soft text-danger shadow-[0_0_0_8px_#FEF5F4]"
                        }`}
                    >
                        {success
                            ? <Check className="h-10 w-10" strokeWidth={2.4} aria-hidden="true"/>
                            : <CircleAlert className="h-10 w-10" strokeWidth={2.2} aria-hidden="true"/>}
                    </span>
                    <h2 id="result-title" className="m-0 mt-2 text-[26px] font-extrabold">{title}</h2>
                    <p id="result-message" className="m-0 text-lg leading-relaxed text-ink-muted">{message}</p>
                </div>
                <div className="border-t border-sage-line2 bg-sage-panel px-7 pb-[calc(16px+env(safe-area-inset-bottom))] pt-4 sm:pb-4">
                    <button
                        onClick={onClose}
                        className={`${success ? "btn-primary" : "btn-secondary"} w-full`}
                        autoFocus
                    >
                        {buttonLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
