import { copyToClipboard } from "../../lib/copyToClipboard";
import QrCode from "../ui/QrCode";

interface Props {
  assistLink: string;
  expired: boolean;
}

export default function AttendanceLinkCard({ assistLink, expired }: Props) {
  if (!assistLink) return null;

  if (expired) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
        <p className="text-sm font-medium text-red-700">
          El tiempo para pasar asistencia ya ha expirado
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5 rounded-2xl border border-blue-100 bg-blue-50/50 p-5 shadow-sm">
      <p className="text-sm font-bold text-[#003366]">Link de asistencia:</p>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
        <div className="flex-1 space-y-3.5">
          <input
            className="w-full rounded-xl border border-blue-200 bg-white px-4 py-2.5 font-mono text-sm text-gray-700 select-all focus:border-[#003366] focus:outline-none"
            type="text"
            value={assistLink}
            readOnly
          />
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              className="rounded-xl border border-blue-200 bg-white px-5 py-2 text-sm font-semibold text-[#003366] transition-colors hover:bg-blue-100/50"
              onClick={() => window.open(assistLink, "_blank")}
            >
              Abrir enlace
            </button>
            <button
              className="rounded-xl bg-[#003366] px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#002244]"
              onClick={() => copyToClipboard(assistLink)}
            >
              Copiar link
            </button>
          </div>
        </div>
        <div className="shrink-0">
          <QrCode value={assistLink} label="QR del link de asistencia" />
        </div>
      </div>
      <p className="text-xs text-gray-500">Este código QR expira junto con el link, en 2 horas.</p>
    </div>
  );
}
