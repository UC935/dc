import type { Metadata } from "next";
import { ProfileSettings } from "@/components/features/settings/profile-settings";

export const metadata: Metadata = { title: "Pengaturan", description: "Pengaturan profil akun." };

export default function SettingsPage() {
  return <ProfileSettings />;
}
