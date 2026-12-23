import { Component, inject, signal } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { RouterLink } from "@angular/router";
import { CartService } from "./cart.service";
import { CartItem } from "./models";
import { errorMessage } from "./api.service";
import { ProductImageComponent } from "./shared";
@Component({
  selector: "app-cart",
  imports: [CurrencyPipe, RouterLink, ProductImageComponent],
  template: ` <div class="container page">
    <p class="eyebrow">YOUR DAILY ROTATION</p>
    <div class="page-heading">
      <h1>Your bag<span>.</span></h1>
      <a routerLink="/" class="back-link">Keep exploring ↗</a>
    </div>
    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }
    @if (!cart.items().length) {
      <div class="empty-state">
        <span class="empty-symbol">↗</span>
        <h2>A fresh start.</h2>
        <p>Your bag is empty. Let’s find your everyday pair.</p>
        <a routerLink="/" class="button dark">Explore sneakers</a>
      </div>
    } @else {
      <div class="shopping-layout">
        <section aria-label="Bag items" class="bag-items">
          @for (i of cart.items(); track i.product.id + i.size) {
            <article class="bag-item">
              <a [routerLink]="['/products', i.product.id]" class="bag-image"
                ><app-product-image
                  [src]="i.product.imageUrl"
                  [alt]="i.product.name"
              /></a>
              <div class="bag-item-copy">
                <span class="brand">{{ i.product.brand }}</span>
                <h3>
                  <a [routerLink]="['/products', i.product.id]">{{
                    i.product.name
                  }}</a>
                </h3>
                <p>US {{ i.size }} · {{ i.product.price | currency }} each</p>
                @if (!i.product.stockQty) {
                  <p class="text-danger">No longer available</p>
                }
                <div class="quantity-controls">
                  <button
                    (click)="update(i, i.quantity - 1)"
                    [disabled]="i.quantity <= 1"
                    [attr.aria-label]="
                      'Decrease quantity for ' + i.product.name
                    "
                  >
                    −</button
                  ><span aria-live="polite">{{ i.quantity }}</span
                  ><button
                    (click)="update(i, i.quantity + 1)"
                    [disabled]="
                      i.quantity >= 99 || i.quantity >= i.product.stockQty
                    "
                    [attr.aria-label]="
                      'Increase quantity for ' + i.product.name
                    "
                  >
                    +
                  </button>
                </div>
              </div>
              <div class="bag-item-end">
                <strong>{{ i.product.price * i.quantity | currency }}</strong
                ><button
                  class="text-button"
                  (click)="remove(i)"
                  [attr.aria-label]="'Remove ' + i.product.name"
                >
                  Remove
                </button>
              </div>
            </article>
          }
        </section>
        <aside class="summary">
          <p class="eyebrow">THE DETAILS</p>
          <h2>Order summary</h2>
          <div class="summary-row">
            <span>Subtotal ({{ cart.count() }} items)</span
            ><span>{{ cart.total() | currency }}</span>
          </div>
          <div class="summary-row"><span>Shipping</span><span>On us</span></div>
          <div class="summary-row total">
            <strong>Total</strong><strong>{{ cart.total() | currency }}</strong>
          </div>
          <a routerLink="/checkout" class="button dark full"
            >Continue to checkout <span>→</span></a
          >
          <p class="fine-print">
            Prices in USD. No additional taxes or shipping charges in this demo.
            Availability checked at checkout.
          </p>
        </aside>
      </div>
    }
  </div>`,
})
export class Cart {
  cart = inject(CartService);
  error = signal("");
  constructor() {
    void this.refresh();
  }
  async refresh() {
    try {
      await this.cart.refresh();
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }
  update(i: CartItem, qty: number) {
    this.error.set("");
    try {
      this.cart.update(i, qty);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }
  remove(i: CartItem) {
    this.cart.remove(i);
    this.error.set("");
  }
}
