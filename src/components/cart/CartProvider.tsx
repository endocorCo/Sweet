"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { CartLine } from "@/types";

const STORAGE_KEY = "sweet-mafia:cart:v1";

type State = { lines: CartLine[] };

type Action =
  | { type: "hydrate"; lines: CartLine[] }
  | { type: "add"; line: CartLine }
  | { type: "setQty"; key: string; quantity: number }
  | { type: "remove"; key: string }
  | { type: "clear" };

export const lineKey = (productId: string, size?: string, color?: string) =>
  [productId, size ?? "_", color ?? "_"].join("|");

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return { lines: action.lines };
    case "add": {
      const existing = state.lines.find((l) => l.key === action.line.key);
      if (existing) {
        return {
          lines: state.lines.map((l) =>
            l.key === action.line.key
              ? { ...l, quantity: Math.min(l.quantity + action.line.quantity, l.maxQuantity) }
              : l,
          ),
        };
      }
      return { lines: [...state.lines, { ...action.line, quantity: Math.min(action.line.quantity, action.line.maxQuantity) }] };
    }
    case "setQty":
      return {
        lines: state.lines
          .map((l) => (l.key === action.key ? { ...l, quantity: Math.max(0, Math.min(action.quantity, l.maxQuantity)) } : l))
          .filter((l) => l.quantity > 0),
      };
    case "remove":
      return { lines: state.lines.filter((l) => l.key !== action.key) };
    case "clear":
      return { lines: [] };
  }
}

function isValidLine(l: unknown): l is CartLine {
  if (!l || typeof l !== "object") return false;
  const x = l as Record<string, unknown>;
  return typeof x.key === "string" && typeof x.productId === "string" && typeof x.unitPrice === "number" && typeof x.quantity === "number";
}

export type Toast = { id: number; line: CartLine; quantity: number };

type CartContextValue = {
  lines: CartLine[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  /** Devuelve cuántas piezas se pudieron agregar realmente (respeta el stock). */
  addItem: (line: Omit<CartLine, "key">) => number;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toast: Toast | null;
  dismissToast: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { lines: [] });
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const linesRef = useRef(state.lines);
  linesRef.current = state.lines;

  // Carga inicial desde localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      dispatch({ type: "hydrate", lines: Array.isArray(parsed) ? parsed.filter(isValidLine) : [] });
    } catch {
      dispatch({ type: "hydrate", lines: [] });
    }
    setHydrated(true);
  }, []);

  // Persistencia
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lines));
    } catch {
      /* almacenamiento lleno o bloqueado: el carrito sigue funcionando en memoria */
    }
  }, [state.lines, hydrated]);

  // Sincroniza entre pestañas
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      try {
        const parsed = e.newValue ? JSON.parse(e.newValue) : [];
        dispatch({ type: "hydrate", lines: Array.isArray(parsed) ? parsed.filter(isValidLine) : [] });
      } catch {
        /* ignore */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addItem = useCallback((input: Omit<CartLine, "key">) => {
    const key = lineKey(input.productId, input.size, input.color);
    const current = linesRef.current.find((l) => l.key === key)?.quantity ?? 0;
    const added = Math.max(0, Math.min(input.quantity, input.maxQuantity - current));
    if (added === 0) return 0;
    const line: CartLine = { ...input, key, quantity: added };
    dispatch({ type: "add", line });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), line, quantity: added });
    toastTimer.current = setTimeout(() => setToast(null), 4200);
    return added;
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const count = state.lines.reduce((n, l) => n + l.quantity, 0);
    const subtotal = state.lines.reduce((n, l) => n + l.quantity * l.unitPrice, 0);
    return {
      lines: state.lines,
      hydrated,
      count,
      subtotal,
      addItem,
      updateQuantity: (key, quantity) => dispatch({ type: "setQty", key, quantity }),
      removeItem: (key) => dispatch({ type: "remove", key }),
      clear: () => dispatch({ type: "clear" }),
      isOpen,
      openCart: () => {
        setToast(null);
        setOpen(true);
      },
      closeCart: () => setOpen(false),
      toast,
      dismissToast: () => setToast(null),
    };
  }, [state.lines, hydrated, isOpen, toast, addItem]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
