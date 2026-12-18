/** Círculo con las iniciales de una persona. */
export default function InitialsAvatar({ name, lastName, admin = false }: { name?: string; lastName?: string; admin?: boolean }) {
    const initials = `${name?.charAt(0) ?? ""}${lastName?.charAt(0) ?? ""}`.toUpperCase();
    return (
        <span
            aria-hidden="true"
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-[17px] font-extrabold ${
                admin ? "bg-mine-soft text-mine-ink" : "bg-brand-soft text-brand"
            }`}
        >
            {initials}
        </span>
    );
}
