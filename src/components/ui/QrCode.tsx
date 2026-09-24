import { useEffect, useId, useRef, useState } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";

interface Props {
  /** URL que se codifica en el QR. */
  value: string;
  /** Descripción del QR, usada para accesibilidad y como título al ampliar. */
  label: string;
  /** Muestra el botón "Descargar QR" y monta el canvas de alta resolución. */
  downloadable?: boolean;
  /** Nombre base del PNG descargado, sin extensión. */
  fileName?: string;
}

const INLINE_SIZE = 160;
const OVERLAY_SIZE = 512;
const DOWNLOAD_SIZE = 1024;

export default function QrCode({ value, label, downloadable = false, fileName = "qr" }: Props) {
  const [expanded, setExpanded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!expanded) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setExpanded(false);
    };
    document.addEventListener("keydown", handleKeyDown);

    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [expanded]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `${fileName}.png`;
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-2 sm:items-start">
      <button
        type="button"
        onClick={() => setExpanded(true)}
        aria-label={`Ampliar ${label}`}
        className="rounded-xl border border-blue-200 bg-white p-3 shadow-sm transition-colors hover:border-[#003366] focus:border-[#003366] focus:outline-none"
      >
        <QRCodeSVG
          value={value}
          size={INLINE_SIZE}
          level="M"
          marginSize={2}
          fgColor="#003366"
          title={label}
        />
      </button>

      <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="rounded-xl border border-blue-200 bg-white px-4 py-1.5 text-xs font-semibold text-[#003366] transition-colors hover:bg-blue-100/50"
        >
          Ampliar
        </button>
        {downloadable && (
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-xl bg-[#003366] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#002244]"
          >
            Descargar QR
          </button>
        )}
      </div>

      {downloadable && (
        <div className="hidden">
          <QRCodeCanvas
            ref={canvasRef}
            value={value}
            size={DOWNLOAD_SIZE}
            level="H"
            marginSize={4}
            fgColor="#003366"
          />
        </div>
      )}

      {expanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setExpanded(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="flex max-h-full flex-col items-center gap-4 overflow-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between gap-6">
              <p id={titleId} className="text-sm font-bold text-[#003366]">
                {label}
              </p>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Cerrar"
                className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 focus:text-[#003366] focus:outline-none"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <QRCodeSVG
              value={value}
              size={OVERLAY_SIZE}
              level="M"
              marginSize={2}
              fgColor="#003366"
              title={label}
              className="h-auto w-[min(80vw,70vh)]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
