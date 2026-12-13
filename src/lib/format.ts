const mxn = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** $6,299 MXN */
export const formatPrice = (value: number) => `${mxn.format(value)} MXN`;
/** $6,299 (para espacios reducidos) */
export const formatPriceShort = (value: number) => mxn.format(value);

const dateFmt = new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short", year: "numeric" });
export const formatDate = (iso: string) => dateFmt.format(new Date(`${iso}T12:00:00`)).replace(/\./g, "");

export const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");
