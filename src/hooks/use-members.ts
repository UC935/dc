"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createStudent, deleteStudent, getStudents, updateStudent, type StudentInput } from "@/services/api/student";
import { createTeacher, deleteTeacher, getTeachers, updateTeacher, type TeacherInput } from "@/services/api/teacher";
import { createEmployee, deleteEmployee, getEmployees, updateEmployee, type EmployeeInput } from "@/services/api/employee";
import type { Employee, Student, Teacher } from "@/types";

export type MemberKind = "students" | "teachers" | "employees";
export type MemberRecord = Student | Teacher | Employee;
export type MemberValues = StudentInput | TeacherInput | EmployeeInput;

export function useMembers(kind: MemberKind) {
  return useQuery<MemberRecord[]>({
    queryKey: ["members", kind],
    queryFn: async () => {
      if (kind === "students") return await getStudents() as MemberRecord[];
      if (kind === "teachers") return await getTeachers() as MemberRecord[];
      return await getEmployees() as MemberRecord[];
    },
  });
}

export function useSaveMember(kind: MemberKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: MemberValues }) => {
      if (kind === "students") {
        if (id) await updateStudent(id, values as Partial<StudentInput>);
        else await createStudent(values as StudentInput);
      } else if (kind === "teachers") {
        if (id) await updateTeacher(id, values as Partial<TeacherInput>);
        else await createTeacher(values as TeacherInput);
      } else if (id) {
        await updateEmployee(id, values as Partial<EmployeeInput>);
      } else {
        await createEmployee(values as EmployeeInput);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["members", kind] }),
  });
}

export function useDeleteMember(kind: MemberKind) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => kind === "students" ? deleteStudent(id) : kind === "teachers" ? deleteTeacher(id) : deleteEmployee(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["members", kind] }),
  });
}
