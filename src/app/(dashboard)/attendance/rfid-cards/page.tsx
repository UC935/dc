import type { Metadata } from "next";
import { RfidCardList } from "@/components/features/attendance/rfid-card-list";
import { requireRoles } from "@/lib/auth";

export const metadata: Metadata = { title: "Kartu RFID", description: "Kelola kartu RFID anggota bimbingan belajar." };

export default async function RfidCardsRoute() {
  await requireRoles(["admin", "employee"]);
  return <RfidCardList />;
}
