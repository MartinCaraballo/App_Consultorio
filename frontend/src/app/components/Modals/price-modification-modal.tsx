import React, { useState } from "react";
import axiosInstance from "@/utils/axios_instance";
import ModalShell from "@/app/components/ui/modal-shell";
import Alert from "@/app/components/ui/alert";
import { Plus, Tag, Trash2 } from "lucide-react";

interface PriceModificationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const PriceModificationModal: React.FC<PriceModificationModalProps> = ({
    isOpen,
    onClose,
}) => {
    const [prices, setPrices] = React.useState<Price[]>([]);

    const [priceToSave, setPriceToSave] = React.useState<Price | undefined>(
        undefined
    );

    const [addingPrice, setAddingPrice] = React.useState(false);

    const [showMessage, setShowMessage] = React.useState(false);
    const [statusMessage, setStatusMessage] = React.useState("");

    const [hoursToPost, setHoursToPost] = React.useState<number>(0);
    const [pricePerHoursToPost, setPricePerHourToPost] =
        React.useState<number>(0);
    const [loading, setLoading] = useState(true);

    // Fetch Prices only when the modal is active.
    React.useEffect(() => {
        if (isOpen) {
            fetchPrices();
        }
    }, [isOpen]);

    async function fetchPrices() {
        setLoading(true);

        axiosInstance
            .get(`/admin/prices`)
            .then((res) => setPrices(res.data))
            .catch((e) => console.error(e))
            .finally(() => setLoading(false));
    }

    async function addPrice() {
        setLoading(true);
        axiosInstance
            .post("/admin/prices", {
                hours: hoursToPost,
                pricePerHour: pricePerHoursToPost,
            })
            .then(() => {
                setShowMessage(true);
                setStatusMessage("Precio añadido con éxito.");
            })
            .catch(() => {
                setShowMessage(true);
                setStatusMessage("Error al intentar agregar el precio.");
            })
            .finally(() => {
                fetchPrices();
                setTimeout(() => setShowMessage(false), 2000);
                setLoading(false);
            });
    }

    async function updatePrice(newPrice: Price) {
        setLoading(true);
        axiosInstance
            .put("/admin/prices", {
                id: newPrice.id,
                hours: newPrice.hours,
                pricePerHour: newPrice.pricePerHour,
            })
            .then(() => {
                setShowMessage(true);
                setStatusMessage("Precio actualizado con éxito.");
                setPriceToSave(undefined);
            })
            .catch(() => {
                setShowMessage(true);
                setStatusMessage("Error al intentar actualizar el precio.");
            })
            .finally(() => {
                setTimeout(() => setShowMessage(false), 2000);
                fetchPrices();
                setLoading(false);
            });
    }

    async function deletePrice(id: number) {
        setLoading(true);
        axiosInstance
            .delete(`/admin/prices/${id}`)
            .then(() => {
                setShowMessage(true);
                setStatusMessage("Precio eliminado con éxito.");
            })
            .catch(() => {
                setShowMessage(true);
                setStatusMessage("Error al intentar eliminar el precio.");
            })
            .finally(() => {
                fetchPrices();
                setTimeout(() => setShowMessage(false), 2000);
                setLoading(false);
            });
    }

    if (!isOpen) return null;

    const inputClass = "field-input min-h-[50px] text-lg font-bold";

    return (
        <ModalShell
            title="Modificar precios"
            subtitle="El precio por hora cambia según la cantidad de horas."
            icon={Tag}
            tone="admin"
            loading={loading}
            onClose={onClose}
            maxWidth="sm:max-w-[720px]"
        >
            <section className="flex flex-col gap-3">
                <h3 className="step">Precios actuales</h3>
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                    {prices.map((price) => {
                        const isEditing = !!(priceToSave && priceToSave.id === price.id);
                        return (
                            <li
                                key={price.id}
                                className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-sage-line p-4"
                            >
                                <span className="text-[15px] font-semibold text-ink-muted">
                                    {`Horas: ${price.hours} · Precio por hora: $${price.pricePerHour}`}
                                </span>
                                <div className="flex flex-wrap items-end gap-3">
                                    <label className="field-label flex-[1_1_120px] text-[15px]">
                                        Horas
                                        <input
                                            type="number"
                                            name="hours"
                                            value={
                                                priceToSave &&
                                                priceToSave.id === price.id
                                                    ? priceToSave.hours
                                                    : price.hours
                                            }
                                            onChange={(e) => {
                                                let newPrice;
                                                let newValue = parseInt(e.target.value);
                                                if (
                                                    priceToSave &&
                                                    priceToSave.id === price.id
                                                ) {
                                                    newPrice = {
                                                        ...priceToSave,
                                                        hours:
                                                            newValue > 144
                                                                ? 144
                                                                : newValue,
                                                    };
                                                } else {
                                                    newPrice = {
                                                        ...price,
                                                        hours:
                                                            newValue > 144
                                                                ? 144
                                                                : newValue,
                                                    };
                                                }
                                                setPriceToSave(newPrice);
                                            }}
                                            placeholder="Horas"
                                            className={inputClass}
                                        />
                                    </label>
                                    <label className="field-label flex-[1_1_150px] text-[15px]">
                                        Precio por hora
                                        <span className="flex items-center gap-1.5">
                                            <span className="text-lg font-extrabold text-ink">$</span>
                                            <input
                                                type="number"
                                                name="price_per_hour"
                                                value={
                                                    priceToSave &&
                                                    priceToSave.id === price.id
                                                        ? priceToSave.pricePerHour
                                                        : price.pricePerHour
                                                }
                                                onChange={(e) => {
                                                    let newPrice;
                                                    if (
                                                        priceToSave &&
                                                        priceToSave.id === price.id
                                                    ) {
                                                        newPrice = {
                                                            ...priceToSave,
                                                            pricePerHour: parseInt(
                                                                e.target.value
                                                            ),
                                                        };
                                                    } else {
                                                        newPrice = {
                                                            ...price,
                                                            pricePerHour: parseInt(
                                                                e.target.value
                                                            ),
                                                        };
                                                    }
                                                    setPriceToSave(newPrice);
                                                }}
                                                placeholder="Precio/Hora"
                                                className={inputClass}
                                            />
                                        </span>
                                    </label>
                                    <div className="flex gap-2">
                                        <button
                                            disabled={!isEditing}
                                            className="btn-primary btn-sm min-h-[50px] px-[18px]"
                                            onClick={() => {
                                                if (
                                                    priceToSave &&
                                                    priceToSave.id === price.id
                                                ) {
                                                    updatePrice(priceToSave);
                                                }
                                            }}
                                        >
                                            Guardar
                                        </button>
                                        <button
                                            onClick={() => deletePrice(price.id)}
                                            aria-label="Eliminar precio"
                                            title="Eliminar precio"
                                            className="btn btn-sm min-h-[50px] w-[50px] border-danger bg-white px-0 text-danger hover:bg-danger-soft"
                                        >
                                            <Trash2 className="h-5 w-5" aria-hidden="true"/>
                                        </button>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </section>

            {addingPrice ? (
                <section className="flex flex-col gap-3.5 rounded-[18px] bg-brand-softer p-[18px]">
                    <h3 className="m-0 flex items-center gap-2.5 text-lg font-extrabold text-brand-ink">
                        <Plus className="h-[22px] w-[22px]" strokeWidth={2.4} aria-hidden="true"/>
                        Agregar precio
                    </h3>
                    <div className="flex flex-wrap items-end gap-3">
                        <label className="field-label flex-[1_1_140px] text-[15px]">
                            Horas
                            <input
                                type="number"
                                name="adding-hours"
                                value={hoursToPost}
                                onChange={(e) => {
                                    try {
                                        const newValue = parseInt(
                                            e.target.value
                                        );
                                        setHoursToPost(newValue);
                                    } catch (e) {}
                                }}
                                placeholder="Horas"
                                className={inputClass}
                            />
                        </label>
                        <label className="field-label flex-[1_1_180px] text-[15px]">
                            Precio por hora
                            <span className="flex items-center gap-1.5">
                                <span className="text-lg font-extrabold text-ink">$</span>
                                <input
                                    type="number"
                                    name="adding-price-per-hour"
                                    value={pricePerHoursToPost}
                                    onChange={(e) => {
                                        try {
                                            const newValue = parseInt(
                                                e.target.value
                                            );
                                            setPricePerHourToPost(newValue);
                                        } catch (e) {}
                                    }}
                                    placeholder="Precio/Hora"
                                    className={inputClass}
                                />
                            </span>
                        </label>
                        <button
                            onClick={() => {
                                addPrice();
                                setAddingPrice(false);
                            }}
                            className="btn-primary btn-sm min-h-[50px] px-[22px]"
                        >
                            Guardar
                        </button>
                    </div>
                </section>
            ) : (
                <button
                    onClick={() => setAddingPrice(true)}
                    className="btn-outline self-start"
                >
                    <Plus className="h-[22px] w-[22px]" strokeWidth={2.4} aria-hidden="true"/>
                    Agregar precio
                </button>
            )}
            {showMessage && (
                <Alert type={statusMessage.includes("éxito") ? "ok" : "error"}>{statusMessage}</Alert>
            )}
        </ModalShell>
    );
};

export default PriceModificationModal;
