import { Component, inject, signal } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { ApiService, errorMessage } from "./api.service";
import { CartService } from "./cart.service";
import { Product } from "./models";
import { ProductImageComponent } from "./shared";
@Component({
  selector: "app-detail",
  imports: [CurrencyPipe, RouterLink, ProductImageComponent],
  template: ` <div class="container page">
    <a routerLink="/" class="back-link">← Back to the collection</a>
    @if (loading()) {
      <div class="loading" role="status">Loading your pair…</div>
    }
    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }
    @if (product(); as p) {
      <div class="detail-grid">
        <div class="detail-image">
          <app-product-image [src]="p.imageUrl" [alt]="p.name" [eager]="true" />
        </div>
        <div class="detail-copy">
          <p class="eyebrow">{{ p.brand }} / EVERYDAY ESSENTIALS</p>
          <h1>{{ p.name }}</h1>
          <p class="detail-price">{{ p.price | currency }}</p>
          <p class="description">{{ p.description }}</p>
          <div class="size-heading">
            <strong>Choose your size</strong><span>US sizing</span>
          </div>
          <div class="size-options" role="group" aria-label="Shoe size">
            @for (s of p.sizes; track s) {
              <button
                [class.selected]="size() === s"
                [attr.aria-pressed]="size() === s"
                (click)="size.set(s); added.set(false)"
              >
                {{ s }}
              </button>
            }
          </div>
          <p class="stock">
            <span [class.unavailable]="!p.stockQty"></span
            >{{
              p.stockQty
                ? p.stockQty + " pairs available"
                : "Currently sold out"
            }}
          </p>
          <button
            class="button dark full"
            (click)="add()"
            [disabled]="!p.stockQty"
          >
            {{ added() ? "Added to your bag ✓" : "Add to bag" }} <span>↗</span>
          </button>
          @if (added()) {
            <p class="success" role="status">
              Your next pair is in the bag. <a routerLink="/cart">View bag →</a>
            </p>
          }
          <div class="detail-note">
            <strong>Keep it simple.</strong>
            <p>
              Free shipping in this demo store. Choose Cash on Delivery or Mock
              UPI at checkout. No real charges.
            </p>
          </div>
        </div>
      </div>
    }
  </div>`,
})
export class Detail {
  api = inject(ApiService);
  cart = inject(CartService);
  route = inject(ActivatedRoute);
  product = signal<Product | null>(null);
  size = signal("");
  error = signal("");
  loading = signal(true);
  added = signal(false);
  constructor() {
    this.route.paramMap.subscribe((p) => void this.load(p.get("id") || ""));
  }
  async load(id: string) {
    this.loading.set(true);
    this.product.set(null);
    this.error.set("");
    this.size.set("");
    this.added.set(false);
    try {
      this.product.set(await this.api.product(id));
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }
  add() {
    this.error.set("");
    try {
      this.cart.add(this.product()!, this.size());
      this.added.set(true);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }
}
