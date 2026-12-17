import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Masukkan alamat email yang valid."),
  password: z.string().min(8, "Kata sandi minimal 8 karakter."),
});

export const registerSchema = loginSchema.extend({
  nama: z.string().min(2, "Nama minimal 2 karakter."),
});

export const studentSchema = z.object({
  nama: z.string().min(2, "Nama minimal 2 karakter."),
  nis: z.string().min(1, "NIS wajib diisi."),
  jenjang: z.string().min(1, "Jenjang wajib dipilih."),
  wali_murid: z.string().min(2, "Nama wali murid wajib diisi."),
  no_hp: z.string().min(8, "Nomor telepon tidak valid."),
  status: z.enum(["aktif", "nonaktif"]),
  rfid_uid: z.string().optional(),
  profile_id: z.string().uuid().optional().or(z.literal("")),
});

export const teacherSchema = z.object({
  nama: z.string().min(2, "Nama minimal 2 karakter."),
  nip: z.string().min(1, "NIP wajib diisi."),
  mata_pelajaran: z.string().min(2, "Mata pelajaran wajib diisi."),
  no_hp: z.string().min(8, "Nomor telepon tidak valid."),
  status: z.enum(["aktif", "nonaktif"]),
  rfid_uid: z.string().optional(),
  profile_id: z.string().uuid().optional().or(z.literal("")),
});

export const employeeSchema = z.object({
  nama: z.string().min(2, "Nama minimal 2 karakter."),
  nip: z.string().min(1, "NIP wajib diisi."),
  jabatan: z.string().min(2, "Jabatan wajib diisi."),
  no_hp: z.string().min(8, "Nomor telepon tidak valid."),
  status: z.enum(["aktif", "nonaktif"]),
  rfid_uid: z.string().optional(),
  profile_id: z.string().uuid().optional().or(z.literal("")),
});

export const scheduleSchema = z.object({
  hari: z.string().min(1, "Hari wajib dipilih."),
  jam_mulai: z.string().min(1, "Jam mulai wajib diisi."),
  jam_selesai: z.string().min(1, "Jam selesai wajib diisi."),
  mata_pelajaran: z.string().min(2, "Mata pelajaran wajib diisi."),
  teacher_id: z.string().uuid("Pilih pengajar."),
  ruang: z.string().min(1, "Ruang wajib diisi."),
  jenjang: z.string().min(1, "Jenjang wajib dipilih."),
}).refine((value) => value.jam_selesai > value.jam_mulai, {
  path: ["jam_selesai"],
  message: "Jam selesai harus setelah jam mulai.",
});

export const rfidSchema = z.object({
  uid: z.string().min(3, "UID kartu minimal 3 karakter."),
  owner_type: z.enum(["student", "teacher", "employee"]),
  owner_id: z.string().uuid("Pilih pemilik kartu."),
});
