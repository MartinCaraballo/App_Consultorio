// components/InfoModal.tsx
'use client'

import React from 'react';
import ResultDialog from "@/app/components/ui/result-dialog";

interface InfoModalProps {
    isOpen: boolean;
    onClose: () => void;
    message: string;
    success: boolean;
}

const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose, message, success }) => {
    if (!isOpen) return null;

    return (
        <ResultDialog
            success={success}
            title={success ? '¡Listo!' : 'No se pudo completar'}
            message={message}
            buttonLabel="Cerrar"
            onClose={onClose}
        />
    );
};

export default InfoModal;
