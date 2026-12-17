import { createClient } from "@/lib/supabase/client";
import type { OwnerType, RfidCard } from "@/types";

export async function getRfidCards() {
  const { data, error } = await createClient().from("rfid_cards").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

export async function getRfidOwners() {
  const { data, error } = await createClient().rpc("list_rfid_owners");
  if (error) throw error;
  return data;
}

export async function getRfidOwner(uid: string) {
  const { data, error } = await createClient().rpc("lookup_rfid_owner", { p_uid: uid });
  if (error) throw error;
  const owner = data[0];
  if (!owner) throw new Error("Kartu tidak terdaftar atau sedang diblokir.");
  return owner;
}

export async function createRfidCard(input: Pick<RfidCard, "uid" | "owner_id" | "owner_type">) {
  const { data, error } = await createClient().from("rfid_cards").insert({ ...input, status: "aktif" }).select().single();
  if (error) throw error;
  return data;
}

export async function setRfidCardStatus(id: string, status: "aktif" | "diblokir") {
  const { data, error } = await createClient().from("rfid_cards").update({ status }).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export function ownerTypeLabel(type: OwnerType) {
  return { student: "Pelajar", teacher: "Pengajar", employee: "Karyawan" }[type];
}
