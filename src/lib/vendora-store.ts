import { useEffect, useState, useCallback } from "react";

export type Vendor = {
  id: string;
  name: string;
  phone: string;
  age: number;
  product: string;
  type: "Shop" | "Roadside";
  stallId?: string;
  location?: string;
  paymentStatus: "Paid" | "Unpaid";
  createdAt: string;
};

export type Stall = {
  id: string;
  code: string;
  section: string;
  vendorId?: string;
};

export type Payment = {
  id: string;
  vendorId: string;
  amount: number;
  date: string;
  type: "Daily" | "Weekly" | "Monthly";
};

export type Note = {
  id: string;
  vendorId: string;
  content: string;
  date: string;
};

export type Admin = {
  name: string;
  email: string;
  password: string;
  marketName: string;
};

export type Session = { email: string } | null;

const KEYS = {
  admin: "vendora.admin",
  session: "vendora.session",
  vendors: "vendora.vendors",
  stalls: "vendora.stalls",
  payments: "vendora.payments",
  notes: "vendora.notes",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("vendora-store", { detail: { key } }));
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function seedStallsIfEmpty() {
  const existing = read<Stall[]>(KEYS.stalls, []);
  if (existing.length) return;
  const sections = ["A", "B", "C"];
  const stalls: Stall[] = [];
  for (const s of sections) {
    for (let i = 1; i <= 8; i++) {
      stalls.push({ id: uid(), code: `${s}-${String(i).padStart(2, "0")}`, section: `Section ${s}` });
    }
  }
  write(KEYS.stalls, stalls);
}

export function useStore<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);

  useEffect(() => {
    setValue(read<T>(key, fallback));
    const handler = (e: Event) => {
      const ev = e as CustomEvent<{ key: string }>;
      if (ev.detail?.key === key) setValue(read<T>(key, fallback));
    };
    const storageHandler = () => setValue(read<T>(key, fallback));
    window.addEventListener("vendora-store", handler);
    window.addEventListener("storage", storageHandler);
    return () => {
      window.removeEventListener("vendora-store", handler);
      window.removeEventListener("storage", storageHandler);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback((v: T | ((p: T) => T)) => {
    const current = read<T>(key, fallback);
    const next = typeof v === "function" ? (v as (p: T) => T)(current) : v;
    write(key, next);
    setValue(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [value, set] as const;
}

export const storeKeys = KEYS;

export function getAdmin() { return read<Admin | null>(KEYS.admin, null); }
export function setAdmin(a: Admin) { write(KEYS.admin, a); }
export function getSession() { return read<Session>(KEYS.session, null); }
export function setSession(s: Session) { write(KEYS.session, s); }

export function initVendora() {
  if (typeof window === "undefined") return;
  seedStallsIfEmpty();
}