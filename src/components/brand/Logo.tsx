import { useId } from "react";
import { MONOGRAM, WORDMARK } from "./paths";

type Props = {
  className?: string;
  /** Color de la cuchilla. Por defecto, sin acento (corte limpio). */
  accent?: string;
  title?: string;
};

/**
 * Logotipo SWEET MAFIA.
 * Archivo extra condensado en peso 900, con el "corte" diagonal que atraviesa todas las letras:
 * la firma visual de la marca. Hereda el color de texto (currentColor) para funcionar en negro,
 * blanco o verde.
 */
export function Wordmark({ className, accent, title = "SWEET MAFIA" }: Props) {
  const id = useId().replace(/:/g, "");
  const { width: W, height: H, d } = WORDMARK;
  const cutY = H * 0.53;
  const gap = H * 0.055;
  const slope = 18;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={title} fill="currentColor">
      <defs>
        <mask id={`wm-${id}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width={W + 20} height={H + 20}>
          <rect x="-10" y="-10" width={W + 20} height={H + 20} fill="#fff" />
          <polygon
            points={`-10,${cutY + slope} ${W + 10},${cutY - slope} ${W + 10},${cutY - slope + gap} -10,${cutY + slope + gap}`}
            fill="#000"
          />
        </mask>
      </defs>
      <path d={d} mask={`url(#wm-${id})`} />
      {accent && (
        <polygon
          points={`-10,${cutY + slope + gap * 0.3} ${W + 10},${cutY - slope + gap * 0.3} ${W + 10},${cutY - slope + gap * 0.7} -10,${cutY + slope + gap * 0.7}`}
          fill={accent}
        />
      )}
    </svg>
  );
}

/** Versión compacta: monograma SM con la cuchilla. Sirve como icono, avatar y favicon. */
export function Monogram({ className, accent = "#A3E635", title = "SWEET MAFIA" }: Props) {
  const id = useId().replace(/:/g, "");
  const { width: W, height: H, d } = MONOGRAM;
  const pad = 40;
  const vbW = W + pad * 2;
  const vbH = H + pad * 2;
  const cutY = pad + H * 0.53;
  const gap = H * 0.075;
  const slope = 42;
  const yAt = (x: number) => cutY + slope - (2 * slope * x) / vbW + gap / 2;
  const t = gap * 0.22;
  return (
    <svg viewBox={`0 0 ${vbW} ${vbH}`} className={className} role="img" aria-label={title} fill="currentColor">
      <defs>
        <mask id={`mg-${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={vbW} height={vbH}>
          <rect width={vbW} height={vbH} fill="#fff" />
          <polygon points={`0,${cutY + slope} ${vbW},${cutY - slope} ${vbW},${cutY - slope + gap} 0,${cutY + slope + gap}`} fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#mg-${id})`}>
        <path d={d} transform={`translate(${pad} ${pad})`} />
      </g>
      {accent !== "none" && (
        <polygon points={`0,${yAt(0) - t} ${vbW},${yAt(vbW) - t} ${vbW},${yAt(vbW) + t} 0,${yAt(0) + t}`} fill={accent} />
      )}
    </svg>
  );
}

/**
 * Logotipo ilustrado (letras verdes escurriendo con contorno crema), fondo transparente.
 * Proporción 733 × 614. Se dimensiona con la altura (h-*) o el ancho (w-*).
 */
export function LogoMark({ className, title = "SWEET MAFIA" }: Pick<Props, "className" | "title">) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/sweet-mafia-logo.webp" alt={title} width={480} height={402} className={className} decoding="async" />
  );
}
