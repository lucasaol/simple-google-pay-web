/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

interface GooglePayButtonProps {
    log: (message: string, context?: any) => void;
}
export const GooglePayButton = ( { log }: GooglePayButtonProps) => {
    
    return (
        <div className="flex gap-4 p-6 font-sans">
            <p className="text-xs italic">Google Pay não suportado neste navegador/dispositivo.</p>
        </div>
    );
}