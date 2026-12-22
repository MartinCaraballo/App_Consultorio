"use client";

import React, { useEffect, useState } from "react";
import HourPanelCard from "@/app/components/hour-panel-card";
import axiosInstance from "@/utils/axios_instance";
import LoadingComponent from "../components/loading/loading";
import {parseDate} from "@/utils/dates";

export default function HourPanel() {
    const [weekCost, setWeekCost] = useState<WeekCostDTO | undefined>(
        undefined
    );
    const [monthCost, setMonthCost] = useState<number>(0);
    const [loading, setLoading] = useState(true);

    const fetchWeekCost = () => {
        axiosInstance
            .get("/user/week-cost")
            .then((res) => setWeekCost(res.data));
    };
    const fetchMonthlyCost = () => {
        axiosInstance
            .get("/user/monthly-cost")
            .then((res) => setMonthCost(res.data));
    };

    useEffect(() => {
        Promise.all([fetchWeekCost(), fetchMonthlyCost()]).then(() =>
            setLoading(false)
        );
    }, []);

    const maxHours = weekCost
        ? Math.max(1, ...weekCost.weekDays.map((d) => d.hoursCount))
        : 1;

    return (
        <main className="page-wrap flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
                <h1 className="page-title">Panel de horas</h1>
                <p className="page-sub">Cuántas horas usaste y cuánto llevás gastado.</p>
            </div>
            {loading && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-sage-bg/60">
                    {<LoadingComponent />}
                </div>
            )}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-3.5">
                <div className="flex flex-col gap-2 rounded-[18px] bg-brand p-4 sm:p-[22px] text-white">
                    <span className="text-sm font-semibold sm:text-base text-brand-light">Total de horas (semana)</span>
                    <span className="text-[30px] sm:text-[40px] font-extrabold leading-none tabular-nums">
                        {`${weekCost ? weekCost.totalHours : 0} hs`}
                    </span>
                </div>
                <div className="card flex flex-col gap-2 p-4 sm:p-[22px]">
                    <span className="text-sm font-semibold sm:text-base text-ink-muted">Costo total (semana)</span>
                    <span className="text-[30px] sm:text-[40px] font-extrabold leading-none tabular-nums">
                        {`$${weekCost ? weekCost.totalCost : 0}`}
                    </span>
                </div>
                <div className="card flex flex-col gap-2 p-4 sm:p-[22px]">
                    <span className="text-sm font-semibold sm:text-base text-ink-muted">Costo total (mes)</span>
                    <span className="text-[30px] sm:text-[40px] font-extrabold leading-none tabular-nums">{`$${monthCost}`}</span>
                </div>
            </div>
            <section className="card flex flex-col px-5 pb-2.5 pt-1 sm:px-[22px]">
                <h2 className="my-3 text-[17px] sm:my-3.5 sm:text-xl font-extrabold">Horas por día de esta semana</h2>
                {weekCost &&
                    weekCost.weekDays.map((day, index) => (
                        <HourPanelCard
                            key={index}
                            day={parseDate(day.date)}
                            hourCuantity={day.hoursCount}
                            maxHours={maxHours}
                        />
                    ))}
            </section>
        </main>
    );
}
