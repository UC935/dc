"use client";

import { ScanLine } from "lucide-react";
import { useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";

/** RFID keyboard-wedge scanner input that focuses automatically and submits on Enter. */
export function RfidScanInput({ onScan, disabled }: { onScan: (uid: string) => void; disabled?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);
  return (
    <form onSubmit={(event) => {
      event.preventDefault();
      const value = inputRef.current?.value.trim();
      if (!value) return;
      onScan(value);
      event.currentTarget.reset();
      inputRef.current?.focus();
    }}>
      <label htmlFor="rfid-scan" className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-300"><ScanLine className="size-4 text-emerald-400" />Pindai kartu RFID</label>
      <Input ref={inputRef} id="rfid-scan" autoComplete="off" placeholder="Tempelkan kartu atau ketik UID, lalu tekan Enter" className="h-12 font-mono" disabled={disabled} />
      <p className="mt-2 text-xs text-zinc-500">Pemindai USB biasanya mengirim UID lalu menekan tombol Enter secara otomatis.</p>
    </form>
  );
}
