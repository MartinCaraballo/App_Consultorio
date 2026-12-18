import React from 'react';
import ResultDialog from "@/app/components/ui/result-dialog";

interface ResultModalProps {
    isOpen: boolean;
    onClose: () => void;
    message: string;
    type: 'success' | 'error';
}

const ResultModal: React.FC<ResultModalProps> = ({ isOpen, onClose, message, type }) => {
    if (!isOpen) return null;

    return (
        <ResultDialog
            success={type === 'success'}
            title={type === 'success' ? 'Reserva confirmada' : 'Error al confirmar'}
            message={message}
            buttonLabel="Aceptar"
            onClose={onClose}
        />
    );
};

export default ResultModal;
