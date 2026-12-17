import type {
  Attendance,
  Employee,
  Profile,
  RfidCard,
  Schedule,
  Student,
  Teacher,
} from "@/types";

type Table<
  Row extends object,
  Insert extends object = Partial<Row>,
  Update extends object = Partial<Insert>,
  Relationships extends { foreignKeyName: string; columns: string[]; isOneToOne?: boolean; referencedRelation: string; referencedColumns: string[] }[] = [],
> = {
  Row: Row & Record<string, unknown>;
  Insert: Insert & Record<string, unknown>;
  Update: Update & Record<string, unknown>;
  Relationships: Relationships;
};

type ScheduleTeacherRelationship = [{
  foreignKeyName: "schedules_teacher_id_fkey";
  columns: ["teacher_id"];
  isOneToOne: false;
  referencedRelation: "teachers";
  referencedColumns: ["id"];
}];

export interface Database {
  public: {
    Tables: {
      profiles: Table<Profile, Omit<Profile, "created_at"> & { created_at?: string }>;
      students: Table<Student, Omit<Student, "id" | "created_at"> & { id?: string; created_at?: string }>;
      teachers: Table<Teacher, Omit<Teacher, "id" | "created_at"> & { id?: string; created_at?: string }>;
      employees: Table<Employee, Omit<Employee, "id" | "created_at"> & { id?: string; created_at?: string }>;
      schedules: Table<Schedule, Omit<Schedule, "id" | "created_at" | "teacher"> & { id?: string; created_at?: string }, Partial<Omit<Schedule, "teacher">>, ScheduleTeacherRelationship>;
      attendance: Table<Attendance, Omit<Attendance, "id" | "created_at" | "owner_name"> & { id?: string; created_at?: string }>;
      rfid_cards: Table<RfidCard, Omit<RfidCard, "id" | "created_at" | "owner_name"> & { id?: string; created_at?: string }>;
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      lookup_rfid_owner: {
        Args: { p_uid: string };
        Returns: { owner_id: string; owner_type: "student" | "teacher" | "employee"; owner_name: string; uid: string }[];
      };
      list_rfid_owners: {
        Args: Record<string, never>;
        Returns: { owner_id: string; owner_type: "student" | "teacher" | "employee"; owner_name: string }[];
      };
      attendance_report: {
        Args: { p_from: string | null; p_to: string | null; p_status: "hadir" | "izin" | "sakit" | "alpa" | null; p_jenjang: string | null };
        Returns: (Attendance & { owner_name: string | null; jenjang: string | null })[];
      };
    };
    Enums: {
      app_role: "admin" | "student" | "teacher" | "employee";
      member_status: "aktif" | "nonaktif";
      attendance_status: "hadir" | "izin" | "sakit" | "alpa";
      owner_type: "student" | "teacher" | "employee";
      card_status: "aktif" | "diblokir";
    };
    CompositeTypes: Record<string, never>;
  };
}
