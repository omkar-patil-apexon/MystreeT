import { Component, inject, signal } from "@angular/core";
import { CurrencyPipe, DatePipe } from "@angular/common";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { ApiService, errorMessage } from "./api.service";
import { Order } from "./models";
import { ProductImageComponent } from "./shared";
@Component({
  selector: "app-orders",
  imports: [CurrencyPipe, DatePipe, RouterLink, ProductImageComponent],
  template: ` <div class="container page">
    <p class="eyebrow">YOUR STREET STORIES</p>
    <h1>
      {{ detail ? (placed ? "A good move." : "Your order.") : "My orders." }}
    </h1>
    @if (loading()) {
      <div class="loading" role="status">Loading orders…</div>
    }
    @if (error()) {
      <div class="alert" role="alert">
        {{ error() }}
        <button class="text-button" (click)="load()">Try again</button>
      </div>
    }
    @if (detail && order(); as o) {
      @if (placed) {
        <div class="confirmation" role="status">
          <span class="checkmark">✓</span>
          <div>
            <h2>You’re all set.</h2>
            <p>
              Your order is placed. Your next chapter starts with a new pair.
            </p>
          </div>
        </div>
      }
      <div class="order-meta">
        <div>
          <span class="eyebrow">ORDER ID</span>
          <p class="order-id">{{ o.id }}</p>
        </div>
        <div>
          <span class="status-pill">{{ o.status }}</span>
          <p>{{ o.createdAt | date: "medium" }}</p>
        </div>
      </div>
      <div class="shopping-layout">
        <div>
          <section class="bag-items">
            @for (i of o.items; track $index) {
              <article class="bag-item">
                <div class="bag-image">
                  <app-product-image [src]="i.imageUrl" [alt]="i.name" />
                </div>
                <div class="bag-item-copy">
                  <h3>{{ i.name }}</h3>
                  <p>US {{ i.size }} · Qty {{ i.quantity }}</p>
                  <p>{{ i.unitPrice | currency }} each</p>
                </div>
                <strong>{{ i.unitPrice * i.quantity | currency }}</strong>
              </article>
            }
          </section>
          <a routerLink="/orders" class="back-link space-top">← All orders</a>
        </div>
        <aside class="summary">
          <h2>The details</h2>
          <p class="eyebrow">SHIPPING TO</p>
          <p class="address">{{ o.shippingAddress }}</p>
          <p class="eyebrow">PAYMENT</p>
          <p>
            {{ o.paymentMode === "COD" ? "Cash on Delivery" : "Mock UPI" }} ·
            Demo
          </p>
          <div class="summary-row total">
            <strong>Total</strong><strong>{{ o.total | currency }}</strong>
          </div>
          <a routerLink="/" class="button dark full">Keep exploring ↗</a>
        </aside>
      </div>
    }
    @if (!detail && !loading() && !error()) {
      @if (!orders().length) {
        <div class="empty-state">
          <h2>Your story starts here.</h2>
          <p>Your first order is just a few steps away.</p>
          <a routerLink="/" class="button dark">Explore sneakers</a>
        </div>
      } @else {
        <div class="order-list">
          @for (o of orders(); track o.id) {
            <a [routerLink]="['/orders', o.id]" class="order-card"
              ><div>
                <span class="eyebrow">{{
                  o.createdAt | date: "mediumDate"
                }}</span>
                <h3>
                  {{ o.items[0].name }}
                  @if (o.items.length > 1) {
                    <span>+ {{ o.items.length - 1 }} more</span>
                  }
                </h3>
                <p class="order-id">{{ o.id }}</p>
              </div>
              <span class="status-pill">{{ o.status }}</span
              ><strong>{{ o.total | currency }}</strong
              ><span aria-hidden="true">↗</span></a
            >
          }
        </div>
      }
    }
  </div>`,
})
export class Orders {
  api = inject(ApiService);
  route = inject(ActivatedRoute);
  orders = signal<Order[]>([]);
  order = signal<Order | null>(null);
  loading = signal(true);
  error = signal("");
  detail = false;
  placed = false;
  constructor() {
    this.route.paramMap.subscribe(() => void this.load());
  }
  async load() {
    this.loading.set(true);
    this.error.set("");
    const id = this.route.snapshot.paramMap.get("id");
    this.detail = !!id;
    this.placed = this.route.snapshot.queryParamMap.has("placed");
    try {
      if (id) this.order.set(await this.api.order(id));
      else this.orders.set(await this.api.orders());
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }
}
