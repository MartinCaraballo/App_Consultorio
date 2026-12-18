import React from "react";
import { Check, CircleAlert } from "lucide-react";

/** Aviso de éxito o error con ícono. */
export default function Alert({ type, children }: { type: "ok" | "error"; children: React.ReactNode }) {
    if (type === "ok") {
        return (
            <div role="status" className="alert-ok">
                <Check className="h-[22px] w-[22px] shrink-0" strokeWidth={2.4} aria-hidden="true"/>
                <span>{children}</span>
            </div>
        );
    }
    return (
        <div role="alert" className="alert-err">
            <CircleAlert className="h-[22px] w-[22px] shrink-0" aria-hidden="true"/>
            <span>{children}</span>
        </div>
    );
}
