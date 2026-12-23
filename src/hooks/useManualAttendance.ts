import { useState } from "react";
import { toast } from "@pheralb/toast";
import { apiClient } from "../lib/api/client";

type RowState = "loading" | "attended" | "absent" | "error";

export function useManualAttendance(attendanceToken: string) {
  const [rowStates, setRowStates] = useState<Record<string, RowState>>({});

  const setState = (phone: string, state: RowState) =>
    setRowStates((prev) => ({ ...prev, [phone]: state }));

  const restoreState = (phone: string, previous?: RowState) =>
    setRowStates((prev) => {
      const next = { ...prev };
      if (previous) next[phone] = previous;
      else delete next[phone];
      return next;
    });

  const register = async (phone: string, attended: boolean) => {
    const previous = rowStates[phone];
    setState(phone, "loading");
    const result = await apiClient.put(`api/class/assist/manual/${attendanceToken}`, {
      phone,
      attended,
    });

    if (result.error) {
      setState(phone, "error");
      toast.error({ text: result.error });
      setTimeout(() => restoreState(phone, previous), 3000);
    } else {
      setState(phone, attended ? "attended" : "absent");
      toast.success({ text: attended ? "Asistencia registrada" : "Ausencia registrada" });
    }
  };

  // Until the teacher changes a row, show what the API has on record
  const rowState = (phone: string, recorded: boolean): RowState =>
    rowStates[phone] ?? (recorded ? "attended" : "absent");

  return { register, rowState };
}
