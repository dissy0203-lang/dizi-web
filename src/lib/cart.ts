import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Product } from "@/lib/catalog";

export type CartLine = { product: Product; quantity: number; selectedColor: string; customText: string };
export const cartLineKey = (line: CartLine) => `${line.product.id}::${line.selectedColor}::${line.customText}`;
type CartState = {
  items: CartLine[]; open: boolean; couponCode: string; setCouponCode: (code: string) => void; add: (product: Product, selectedColor?: string, customText?: string) => void;
  remove: (id: string) => void; setQuantity: (id: string, quantity: number) => void; clear: () => void; setOpen: (open: boolean) => void;
};
export const useCart = create<CartState>()(persist((set) => ({
  items: [], open: false, couponCode: "",
  setCouponCode: (couponCode) => set({ couponCode }),
  add: (product, selectedColor = product.default_color, customText = "") => set((state) => {
    const existing = state.items.find((line) => line.product.id === product.id && line.selectedColor === selectedColor && line.customText === customText);
    if (existing) return { items: state.items.map((line) => line === existing ? { ...line, quantity: Math.min(20, product.stock, line.quantity + 1) } : line), open: true };
    return { items: [...state.items, { product, quantity: 1, selectedColor, customText }], open: true };
  }),
  remove: (key) => set((state) => ({ items: state.items.filter((line) => cartLineKey(line) !== key) })),
  setQuantity: (key, quantity) => set((state) => ({ items: quantity <= 0 ? state.items.filter((line) => cartLineKey(line) !== key) : state.items.map((line) => cartLineKey(line) === key ? { ...line, quantity: Math.min(20, line.product.stock, quantity) } : line) })),
  clear: () => set({ items: [], open: false, couponCode: "" }),
  setOpen: (open) => set({ open }),
}), { name: "dizi-keychain-cart", storage: createJSONStorage(() => localStorage) }));
