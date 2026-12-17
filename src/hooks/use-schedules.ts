"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createSchedule, deleteSchedule, getSchedules, updateSchedule, type ScheduleInput } from "@/services/api/schedule";

export function useSchedules() {
  return useQuery({ queryKey: ["schedules"], queryFn: getSchedules });
}

export function useSaveSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, values }: { id?: string; values: ScheduleInput }) => id ? updateSchedule(id, values) : createSchedule(values),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["schedules"] }),
  });
}

export function useDeleteSchedule() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: deleteSchedule, onSuccess: () => queryClient.invalidateQueries({ queryKey: ["schedules"] }) });
}
