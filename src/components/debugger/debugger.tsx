/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";

export interface LogEntry {
    timestamp: string;
    message: string;
    context?: any;
}

interface DebuggerProps {
    logs: LogEntry[]
}

export const Debugger = ({ logs }: DebuggerProps) => {
    
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

    return (
        <>
            <div className="flex flex-col gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Inspector:</span>
                <div className="bg-[#1e1e1e] rounded-lg overflow-hidden border border-gray-700 shadow-2xl">
                    <div className="h-64 overflow-y-auto p-2 font-mono text-[11px]">
                        {logs.length === 0 && <p className="text-gray-600 italic p-2">Nenhum evento registrado ainda...</p>}
                        {logs.map((log, i) => (
                            <div key={i} className="mb-1 border-b border-gray-800 last:border-0">
                                <div 
                                    className={`flex items-start gap-2 p-1 cursor-pointer hover:bg-gray-800 rounded transition-colors ${expandedIndex === i ? 'bg-gray-800' : ''}`}
                                    onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
                                >
                                    <span className="text-gray-500 whitespace-nowrap">[{log.timestamp}]</span>
                                    <span className={log.message.includes('❌') ? 'text-red-400' : 'text-green-400'}>
                                        {log.message}
                                    </span>
                                    {log.context && (
                                        <span className="ml-auto text-[10px] bg-gray-700 text-gray-300 px-1 rounded">
                                            {expandedIndex === i ? '▲ Hide' : '▼ Context'}
                                        </span>
                                    )}
                                </div>
                                
                                {log.context && expandedIndex === i && (
                                    <div className="p-3 bg-black/50 border-l-2 border-green-500 m-1 rounded shadow-inner animate-in fade-in duration-300">
                                        <pre className="text-blue-300 whitespace-pre-wrap break-all">
                                            {JSON.stringify(log.context, null, 2)}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}