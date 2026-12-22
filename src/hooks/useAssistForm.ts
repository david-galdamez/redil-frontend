import { useEffect, useState } from "react";
import { toast } from "@pheralb/toast";
import { apiClient, type Error } from "../lib/api/client";

const PHONE_KEY = "assist_phone";

// localStorage may be unavailable (e.g. in private mode)
function getSavedPhone() {
  try {
    return localStorage.getItem(PHONE_KEY) ?? "";
  } catch {
    return "";
  }
}

function savePhone(phone: string) {
  try {
    localStorage.setItem(PHONE_KEY, phone);
  } catch {
    // Without storage, the student types the phone every time
  }
}

export function useAssistForm(attendanceToken: string) {
  const [form, setForm] = useState({ phone: "", attended: false });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ phone: "", attended: "", general: "" });

  // Read after mount because the form is rendered on the server first
  useEffect(() => {
    const phone = getSavedPhone();
    if (phone) setForm((prev) => (prev.phone ? prev : { ...prev, phone }));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({ phone: "", attended: "", general: "" });

    if (!form.attended) {
      setErrors((prev) => ({
        ...prev,
        attended: "Marca la casilla para confirmar tu asistencia.",
      }));
      return;
    }

    setLoading(true);
    try {
      const result = await apiClient.post<string>(
        `api/class/assist/register/${attendanceToken}`,
        form
      );

      if (result.errors) {
        result.errors.forEach((err: Error) => {
          if (err.field.toLowerCase() === "phone") {
            setErrors((prev) => ({ ...prev, phone: err.message }));
          }
        });
        return;
      }

      if (result.error) {
        setErrors((prev) => ({ ...prev, general: result.error || "Ocurrió un error desconocido" }));
        return;
      }

      savePhone(form.phone.trim());
      setForm({ phone: "", attended: false });
      toast.success({ text: "Asistencia registrada con éxito" });
    } catch (err) {
      console.error("Error registering assist:", err);
      toast.error({ text: "Ocurrió un error inesperado" });
    } finally {
      setLoading(false);
    }
  };

  return { form, loading, errors, handleChange, handleSubmit };
}
