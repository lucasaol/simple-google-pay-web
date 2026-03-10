/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Debugger, LogEntry } from "@/components/debugger";
import { GooglePayButton } from "@/components/google-pay-button";
import { useState } from "react";

export default function Home() {
  
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = (message: string, context?: any) => {
      const newEntry: LogEntry = {
          timestamp: new Date().toLocaleTimeString(),
          message,
          context
      };
      setLogs(prev => [newEntry, ...prev]);
  };
  
  return (
    <main className="grid sm:grid-cols-2 gap-4 py-16 px-8 sm:py-32 sm:px-16 items-center justify-between w-full">

      <div className="text-center sm:text-start">
        <h1 className="text-3xl font-semibold">Simple Google Pay button Web API</h1>
        
        <GooglePayButton log={addLog} />
      </div>

      <div className="w-full">
        <Debugger logs={logs} />
        
        <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Eventos Recentes (Top-down)</span>
            <button onClick={() => setLogs([])} className="text-[10px] text-blue-500 hover:underline cursor-pointer">Limpar Logs</button>
        </div>
      </div>
    </main>
  );
}