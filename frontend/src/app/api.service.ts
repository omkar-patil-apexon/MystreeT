import { inject, Injectable } from "@angular/core";
import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { Order, Product, ProductInput } from "./models";
export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse)
    return (
      error.error?.message ||
      (error.status === 0
        ? "Cannot reach the server. Check that the backend is running, then try again."
        : "Something went wrong. Please try again.")
    );
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}
@Injectable({ providedIn: "root" })
export class ApiService {
  private http = inject(HttpClient);
  products(params: Record<string, string> = {}) {
    return firstValueFrom(
      this.http.get<Product[]>("/api/products", { params }),
    );
  }
  product(id: string) {
    return firstValueFrom(this.http.get<Product>("/api/products/" + id));
  }
  saveProduct(product: ProductInput, id?: string) {
    return firstValueFrom(
      id
        ? this.http.put<Product>("/api/products/" + id, product)
        : this.http.post<Product>("/api/products", product),
    );
  }
  deleteProduct(id: string) {
    return firstValueFrom(this.http.delete<void>("/api/products/" + id));
  }
  order(id: string) {
    return firstValueFrom(this.http.get<Order>("/api/orders/" + id));
  }
  orders() {
    return firstValueFrom(this.http.get<Order[]>("/api/orders/mine"));
  }
  placeOrder(body: {
    items: { productId: string; size: string; quantity: number }[];
    shippingAddress: string;
    paymentMode: string;
  }) {
    return firstValueFrom(this.http.post<Order>("/api/orders", body));
  }
}
