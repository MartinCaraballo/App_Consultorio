/** Ruedita de carga pequeña para usar dentro de botones. */
export default function Spinner({ className = "" }: { className?: string }) {
    return (
        <span
            className={`inline-block h-5 w-5 animate-spin rounded-full border-[3px] border-current border-t-transparent ${className}`}
            aria-hidden="true"
        />
    );
}
