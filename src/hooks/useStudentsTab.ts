import { useState, useEffect } from "react";
import { useDebounce } from "./useDebounce";
import type { ClassStudentDto } from "../types/students";
import { apiClient } from "../lib/api/client";

export function useStudentsTab(id: string, scope: "class" | "redil" = "class") {
  const [students, setStudents] = useState<ClassStudentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");

  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ page: String(page) });
        if (debouncedSearch) params.set("search", debouncedSearch);

        const endpoint = scope === "redil" ? `api/student/redil/${id}` : `api/class/${id}/students`;

        const result = await apiClient.get<PaginatedResponse<ClassStudentDto[]>>(
          `${endpoint}?${params}`
        );

        if (result.error || result.data === null) {
          setError(result.error || "Error cargando estudiantes");
          return;
        }

        setStudents(result.data?.data ?? []);
        setTotalPages(result.data?.totalPages ?? 1);
      } catch {
        setError("Error de red al cargar estudiantes");
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [id, scope, page, debouncedSearch]);

  return { students, loading, error, page, setPage, totalPages, search, setSearch };
}
