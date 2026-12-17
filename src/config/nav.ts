import type { NavItem, Role } from "@/types";

export const navigation: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard", roles: ["admin", "student", "teacher", "employee"] },
  {
    label: "Data Anggota",
    icon: "UsersRound",
    roles: ["admin"],
    children: [
      { label: "Pelajar", href: "/members/students", icon: "GraduationCap", roles: ["admin"] },
      { label: "Pengajar", href: "/members/teachers", icon: "BookOpen", roles: ["admin"] },
      { label: "Karyawan", href: "/members/employees", icon: "BriefcaseBusiness", roles: ["admin"] },
    ],
  },
  { label: "Jadwal", href: "/schedule", icon: "CalendarDays", roles: ["admin", "student", "teacher", "employee"] },
  {
    label: "Absensi",
    icon: "ClipboardCheck",
    roles: ["admin", "student", "teacher", "employee"],
    children: [
      { label: "Scan / Input", href: "/attendance", icon: "ScanLine", roles: ["admin", "employee"] },
      { label: "Laporan", href: "/attendance/report", icon: "FileBarChart", roles: ["admin", "teacher", "employee"] },
      { label: "Kartu RFID", href: "/attendance/rfid-cards", icon: "CreditCard", roles: ["admin", "employee"] },
    ],
  },
  { label: "Pengaturan", href: "/settings", icon: "Settings2", roles: ["admin", "student", "teacher", "employee"] },
];

export function getNavigationForRole(role: Role) {
  return navigation.flatMap((item) => {
    if (!item.roles.includes(role)) return [];
    if (!item.children) return [item];
    const children = item.children.filter((child) => child.roles.includes(role));
    return children.length ? [{ ...item, children }] : [];
  });
}
