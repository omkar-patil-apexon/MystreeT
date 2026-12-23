import { CartItem } from "./models";
export const cartTotal = (items: CartItem[]) =>
  items.reduce(
    (sum, i) => sum + Math.round(i.product.price * 100) * i.quantity,
    0,
  ) / 100;
export function restoreCart(raw: string | null): CartItem[] {
  try {
    const parsed: unknown = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed) || parsed.length > 100) return [];
    const seen = new Set<string>();
    return parsed.filter((i): i is CartItem => {
      if (!i || typeof i !== "object") return false;
      const p = i.product;
      const valid =
        p &&
        typeof p.id === "string" &&
        /^[0-9a-f-]{36}$/i.test(p.id) &&
        typeof p.name === "string" &&
        typeof p.brand === "string" &&
        typeof p.description === "string" &&
        typeof p.imageUrl === "string" &&
        /^(https?:\/\/|\/images\/)/.test(p.imageUrl) &&
        Number.isFinite(p.price) &&
        p.price > 0 &&
        Number.isInteger(p.stockQty) &&
        Array.isArray(p.sizes) &&
        typeof i.size === "string" &&
        p.sizes.includes(i.size) &&
        Number.isInteger(i.quantity) &&
        i.quantity > 0 &&
        i.quantity <= 99;
      const key = p?.id + ":" + i.size;
      if (!valid || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  } catch {
    return [];
  }
}
