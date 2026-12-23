import { computed, inject, Injectable, signal } from "@angular/core";
import { CartItem, Product } from "./models";
import { ApiService } from "./api.service";
import { cartTotal, restoreCart } from "./cart.utils";
@Injectable({ providedIn: "root" })
export class CartService {
  private api = inject(ApiService);
  private state = signal<CartItem[]>(this.restore());
  items = this.state.asReadonly();
  count = computed(() => this.items().reduce((n, i) => n + i.quantity, 0));
  total = computed(() => cartTotal(this.items()));
  storageWarning = signal("");
  private restore() {
    try {
      return restoreCart(localStorage.getItem("mystreet.cart.v1"));
    } catch {
      return [];
    }
  }
  private save(items: CartItem[]) {
    this.state.set(items);
    try {
      localStorage.setItem("mystreet.cart.v1", JSON.stringify(items));
    } catch {
      this.storageWarning.set(
        "Your browser could not save your bag. Keep this tab open until checkout.",
      );
    }
  }
  add(product: Product, size: string) {
    if (!product.sizes.includes(size))
      throw new Error("Choose a size before adding to your bag.");
    const total = this.items()
      .filter((i) => i.product.id === product.id)
      .reduce((n, i) => n + i.quantity, 0);
    if (total >= product.stockQty)
      throw new Error("You already have all available stock in your bag.");
    const existing = this.items().find(
      (i) => i.product.id === product.id && i.size === size,
    );
    if (existing && existing.quantity >= 99)
      throw new Error("The maximum quantity is 99 per size.");
    this.save(
      existing
        ? this.items().map((i) =>
            i === existing ? { ...i, product, quantity: i.quantity + 1 } : i,
          )
        : [...this.items(), { product, size, quantity: 1 }],
    );
  }
  update(item: CartItem, quantity: number) {
    const others = this.items()
      .filter((i) => i !== item && i.product.id === item.product.id)
      .reduce((n, i) => n + i.quantity, 0);
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99 ||
      quantity + others > item.product.stockQty
    )
      throw new Error(
        "Choose a quantity within the available stock (maximum 99).",
      );
    this.save(this.items().map((i) => (i === item ? { ...i, quantity } : i)));
  }
  remove(item: CartItem) {
    this.save(this.items().filter((i) => i !== item));
  }
  clear() {
    this.save([]);
  }
  async refresh() {
    const products = await this.api.products();
    this.save(
      this.items().map((i) => ({
        ...i,
        product: products.find((p) => p.id === i.product.id) || {
          ...i.product,
          stockQty: 0,
        },
      })),
    );
    for (const i of this.items()) {
      const total = this.items()
        .filter((line) => line.product.id === i.product.id)
        .reduce((n, line) => n + line.quantity, 0);
      if (!i.product.sizes.includes(i.size) || total > i.product.stockQty)
        throw new Error(
          i.product.name +
            " has changed availability. Please update or remove it from your bag.",
        );
    }
  }
}
