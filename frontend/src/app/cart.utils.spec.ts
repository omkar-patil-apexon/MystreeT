import { describe, expect, it } from "vitest";
import { cartTotal, restoreCart } from "./cart.utils";
import { CartItem } from "./models";
const item: CartItem = {
  product: {
    id: "00000000-0000-0000-0000-000000000001",
    name: "Sneaker",
    brand: "Test",
    description: "Test",
    price: 19.99,
    imageUrl: "/images/air.svg",
    sizes: ["9"],
    stockQty: 10,
  },
  size: "9",
  quantity: 3,
};
describe("Persistent cart", () => {
  it("calculates money using integer cents", () => {
    expect(cartTotal([item])).toBe(59.97);
    expect(cartTotal([])).toBe(0);
  });
  it("restores valid quantities and selected size", () => {
    expect(restoreCart(JSON.stringify([item]))).toEqual([item]);
  });
  it("recovers from invalid JSON and invalid shapes", () => {
    for (const value of ["broken", "{}", "null", "[null]", "[1]"])
      expect(restoreCart(value)).toEqual([]);
  });
  it("discards manipulated quantities, prices and duplicate lines", () => {
    expect(
      restoreCart(
        JSON.stringify([
          { ...item, quantity: -1 },
          { ...item, quantity: 1.5 },
          { ...item, quantity: 100 },
        ]),
      ),
    ).toEqual([]);
    expect(restoreCart(JSON.stringify([item, item]))).toEqual([item]);
    expect(
      restoreCart(
        JSON.stringify([{ ...item, product: { ...item.product, price: -10 } }]),
      ),
    ).toEqual([]);
  });
  it("discards unsafe image URLs and unavailable sizes", () => {
    expect(
      restoreCart(
        JSON.stringify([
          { ...item, size: "99" },
          {
            ...item,
            product: { ...item.product, imageUrl: "javascript:alert(1)" },
          },
        ]),
      ),
    ).toEqual([]);
  });
});
