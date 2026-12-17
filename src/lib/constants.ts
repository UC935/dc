import type { Role } from "@/types";

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrator",
  student: "Pelajar",
  teacher: "Pengajar",
  employee: "Karyawan",
};

export const WEEKDAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"] as const;
export const STUDY_LEVELS = ["SD", "SMP", "SMA"] as const;
