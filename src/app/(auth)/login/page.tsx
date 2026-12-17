import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Masuk", description: "Masuk ke sistem administrasi RuangBelajar." };

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
