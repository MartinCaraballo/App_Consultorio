"use client";

import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { useRouter } from "next/navigation";
import UserManagementModal from "@/app/components/Modals/user-management-modal";
import ApprovalModal from "@/app/components/Modals/approval-modal";
import PriceModificationModal from "@/app/components/Modals/price-modification-modal";
import ChangePasswordModal from "@/app/components/Modals/change-password-modal";
import ReportErrorModal from "@/app/components/Modals/report-error-modal";
import LoadingComponent from "../components/loading/loading";
import HoursReportModal from "@/app/components/Modals/hours-report-modal";
import type { LucideIcon } from "lucide-react";
import { ChevronRight, FileText, Lock, LogOut, MessageSquareWarning, Tag, UserCheck, Users } from "lucide-react";

type RowProps = {
    icon: LucideIcon;
    title: string;
    description: string;
    onClick: () => void;
    admin?: boolean;
};

const ProfileRow = ({ icon: Icon, title, description, onClick, admin = false }: RowProps) => (
    <li className="border-t border-sage-line2 first:border-t-0">
        <button
            onClick={onClick}
            className="flex min-h-[64px] w-full items-center gap-3 px-4 sm:min-h-[76px] sm:gap-4 sm:px-[18px] py-3 text-left transition-colors hover:bg-sage-panel"
        >
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-[14px] ${admin ? "bg-mine-soft text-mine-ink" : "bg-brand-soft text-brand"}`}>
                <Icon className="h-6 w-6" aria-hidden="true"/>
            </span>
            <span className="flex flex-1 flex-col gap-0.5">
                <span className="text-base font-bold text-ink sm:text-lg">{title}</span>
                <span className="text-[15px] text-ink-soft">{description}</span>
            </span>
            <ChevronRight className="h-[22px] w-[22px] shrink-0 text-[#7A8781]" aria-hidden="true"/>
        </button>
    </li>
);

interface JwtPayload {
    sub: string;
    name: string;
    lastname: string;
    role: string;
    exp: number;
}

const Profile = () => {
    const [userInfo, setUserInfo] = useState<JwtPayload | null>(null);
    const router = useRouter();

    useEffect(() => {
        const token = document.cookie.split("=")[1];
        if (token) {
            try {
                const decodedToken = jwtDecode<JwtPayload>(token);
                setUserInfo(decodedToken);
            } catch (error) {
                console.error("Error decoding token:", error);
            }
        } else {
            router.push("/login");
        }
    }, [router]);

    const handleLogout = async () => {
        document.cookie = `authToken=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;`;
        router.push("/login");
    };

    const [isUserModalOpen, setUserModalOpen] = useState(false);
    const [isApprovalModalOpen, setApprovalModalOpen] = useState(false);
    const [isPriceModalOpen, setPriceModalOpen] = useState(false);
    const [isChangePassModalOpen, setChangePassModalOpen] = useState(false);
    const [isReportErrorModalOpen, setReportErrorModalOpen] = useState(false);
    const [isHourReportModalOpen, setHourReportModalOpen] = useState(false);

    const initials = `${userInfo?.name?.charAt(0) ?? ""}${userInfo?.lastname?.charAt(0) ?? ""}`.toUpperCase();

    return (
        <main className="page-wrap flex flex-col gap-6">
            <h1 className="page-title">Mi perfil</h1>
            <div className="flex flex-wrap items-start gap-5">
                <section className="card flex flex-[1_1_300px] flex-col items-center gap-3.5 px-6 py-8 text-center">
                    <div className="grid h-20 w-20 place-items-center rounded-full bg-brand-soft text-[28px] sm:h-28 sm:w-28 sm:text-[40px] font-extrabold text-brand" aria-hidden="true">
                        {initials}
                    </div>
                    <div className="flex flex-col gap-1">
                        <span className="text-xl sm:text-[26px] font-extrabold">{`${userInfo?.name} ${userInfo?.lastname}`}</span>
                        <span className="break-all text-[15px] sm:text-[17px] text-ink-muted">{userInfo?.sub}</span>
                    </div>
                    <button onClick={handleLogout} className="btn-danger mt-3.5 w-full">
                        <LogOut className="h-[22px] w-[22px]" aria-hidden="true"/>
                        Cerrar sesión
                    </button>
                </section>

                <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
                    <section className="card overflow-hidden">
                        <h2 className="m-0 px-[18px] pb-2.5 pt-5 text-[17px] font-extrabold sm:text-xl">Mi cuenta</h2>
                        <ul className="m-0 list-none p-0">
                            <ProfileRow icon={FileText} title="Reporte de horas" description="Tus reservas y el costo entre dos fechas" onClick={() => setHourReportModalOpen(true)}/>
                            <ProfileRow icon={Lock} title="Cambiar contraseña" description="Elegí una contraseña nueva" onClick={() => setChangePassModalOpen(true)}/>
                            <ProfileRow icon={MessageSquareWarning} title="Reportar un problema" description="Contanos si algo no funciona bien" onClick={() => setReportErrorModalOpen(true)}/>
                        </ul>
                    </section>

                    {userInfo?.role === "ADMIN" && (
                        <section className="card overflow-hidden">
                            <div className="flex flex-wrap items-center justify-between gap-2 px-[18px] pb-2.5 pt-5">
                                <h2 className="m-0 text-[17px] font-extrabold sm:text-xl">Administración</h2>
                                <span className="whitespace-nowrap rounded-full bg-mine-soft px-3 py-1 text-sm font-bold text-mine-ink">Solo administradores</span>
                            </div>
                            <ul className="m-0 list-none p-0">
                                <ProfileRow admin icon={UserCheck} title="Autorizaciones pendientes" description="Aprobar o rechazar personas nuevas" onClick={() => setApprovalModalOpen(true)}/>
                                <ProfileRow admin icon={Users} title="Ver usuarios" description="Administradores, permisos y datos de cada persona" onClick={() => setUserModalOpen(true)}/>
                                <ProfileRow admin icon={Tag} title="Modificar precios" description="Precio por hora según la cantidad de horas" onClick={() => setPriceModalOpen(true)}/>
                            </ul>
                        </section>
                    )}
                </div>
            </div>
            <UserManagementModal
                isOpen={isUserModalOpen}
                onClose={() => setUserModalOpen(false)}
            />
            <ApprovalModal
                isOpen={isApprovalModalOpen}
                onClose={() => setApprovalModalOpen(false)}
            />
            <PriceModificationModal
                isOpen={isPriceModalOpen}
                onClose={() => setPriceModalOpen(false)}
            />
            <ChangePasswordModal
                isOpen={isChangePassModalOpen}
                onClose={() => setChangePassModalOpen(false)}
            />
            <ReportErrorModal
                isOpen={isReportErrorModalOpen}
                onClose={() => setReportErrorModalOpen(false)}
            />
            <HoursReportModal
                isOpen={isHourReportModalOpen}
                onClose={() => setHourReportModalOpen(false)}
            />
        </main>
    );
};

export default Profile;
