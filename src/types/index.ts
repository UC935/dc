export type Role = "admin" | "student" | "teacher" | "employee";
export type MemberStatus = "aktif" | "nonaktif";
export type AttendanceStatus = "hadir" | "izin" | "sakit" | "alpa";
export type OwnerType = "student" | "teacher" | "employee";

export interface Profile {
  id: string;
  nama: string;
  email: string;
  role: Role;
  avatar_url: string | null;
  created_at: string;
}

export interface Student {
  id: string;
  profile_id: string | null;
  nama: string;
  nis: string;
  jenjang: string;
  wali_murid: string;
  no_hp: string;
  status: MemberStatus;
  rfid_uid: string | null;
  created_at: string;
}

export interface Teacher {
  id: string;
  profile_id: string | null;
  nama: string;
  nip: string;
  mata_pelajaran: string;
  no_hp: string;
  status: MemberStatus;
  rfid_uid: string | null;
  created_at: string;
}

export interface Employee {
  id: string;
  profile_id: string | null;
  nama: string;
  nip: string;
  jabatan: string;
  no_hp: string;
  status: MemberStatus;
  rfid_uid: string | null;
  created_at: string;
}

export interface Schedule {
  id: string;
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
  mata_pelajaran: string;
  teacher_id: string;
  ruang: string;
  jenjang: string;
  created_at: string;
  teacher?: Pick<Teacher, "nama"> | null;
}

export interface Attendance {
  id: string;
  rfid_uid: string;
  owner_id: string;
  owner_type: OwnerType;
  waktu: string;
  status: AttendanceStatus;
  created_at: string;
  owner_name?: string;
}

export interface RfidCard {
  id: string;
  uid: string;
  owner_id: string;
  owner_type: OwnerType;
  status: "aktif" | "diblokir";
  created_at: string;
  owner_name?: string;
}

export interface NavItem {
  label: string;
  href?: string;
  icon: string;
  roles: Role[];
  children?: NavItem[];
}
