import { Component, inject, signal } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { ApiService, errorMessage } from "./api.service";
import { CartService } from "./cart.service";
@Component({
  selector: "app-checkout",
  imports: [CurrencyPipe, FormsModule, RouterLink],
  template: ` <div class="container page">
    <a routerLink="/cart" class="back-link">← Back to your bag</a>
    <p class="eyebrow space-top">ONE MORE STEP</p>
    <h1>Make it yours<span>.</span></h1>
    @if (error()) {
      <p role="alert" class="alert">
        {{ error() }} <a routerLink="/cart">Review your bag</a>
      </p>
    }
    @if (!cart.items().length) {
      <div class="empty-state">
        <h2>Your bag is empty.</h2>
        <a routerLink="/" class="button dark">Find your pair</a>
      </div>
    } @else {
      <form
        #form="ngForm"
        (ngSubmit)="form.valid && place()"
        class="shopping-layout"
      >
        <div class="checkout-fields">
          <section class="form-section">
            <h2><span class="step-number">01</span> Shipping details</h2>
            <p>Where should your new pair feel at home?</p>
            <label
              >Full name<input
                name="name"
                [(ngModel)]="address.name"
                required
                pattern=".*[^ ].*"
                maxlength="100"
                autocomplete="shipping name" /></label
            ><label
              >Street address<input
                name="street"
                [(ngModel)]="address.street"
                required
                pattern=".*[^ ].*"
                minlength="3"
                maxlength="200"
                autocomplete="shipping address-line1" /></label
            ><label
              >Apartment, suite, etc. <span class="optional">(optional)</span
              ><input
                name="line2"
                [(ngModel)]="address.line2"
                maxlength="100"
                autocomplete="shipping address-line2"
            /></label>
            <div class="form-row">
              <label
                >City<input
                  name="city"
                  [(ngModel)]="address.city"
                  required
                  pattern=".*[^ ].*"
                  maxlength="100"
                  autocomplete="shipping address-level2" /></label
              ><label
                >State / region<input
                  name="region"
                  [(ngModel)]="address.region"
                  required
                  pattern=".*[^ ].*"
                  maxlength="100"
                  autocomplete="shipping address-level1"
              /></label>
            </div>
            <div class="form-row">
              <label
                >Postal code<input
                  name="postal"
                  [(ngModel)]="address.postal"
                  required
                  [pattern]="postalPattern"
                  maxlength="20"
                  autocomplete="shipping postal-code" /></label
              ><label
                >Country<input
                  name="country"
                  [(ngModel)]="address.country"
                  required
                  pattern=".*[^ ].*"
                  maxlength="100"
                  autocomplete="shipping country-name"
              /></label>
            </div>
          </section>
          <fieldset class="form-section payment">
            <legend><span class="step-number">02</span> Payment method</legend>
            <p>
              This is a demo checkout. Both options always succeed; no money is
              collected.
            </p>
            <label class="radio-card" [class.chosen]="payment === 'COD'"
              ><input
                type="radio"
                name="payment"
                value="COD"
                [(ngModel)]="payment"
              /><span
                ><strong>Cash on Delivery</strong
                ><small
                  >A familiar choice. Simulated for this demo.</small
                ></span
              ></label
            ><label class="radio-card" [class.chosen]="payment === 'MOCK_UPI'"
              ><input
                type="radio"
                name="payment"
                value="MOCK_UPI"
                [(ngModel)]="payment"
              /><span
                ><strong>Mock UPI</strong
                ><small
                  >Instant mock payment. No UPI details needed.</small
                ></span
              ></label
            >
          </fieldset>
        </div>
        <aside class="summary">
          <p class="eyebrow">YOUR NEXT PAIRS</p>
          <h2>Order summary</h2>
          @for (i of cart.items(); track i.product.id + i.size) {
            <div class="checkout-item">
              <div>
                <strong>{{ i.product.name }}</strong
                ><small>US {{ i.size }} · Qty {{ i.quantity }}</small>
              </div>
              <span>{{ i.quantity * i.product.price | currency }}</span>
            </div>
          }
          <div class="summary-row"><span>Shipping</span><span>On us</span></div>
          <div class="summary-row total">
            <strong>Total</strong><strong>{{ cart.total() | currency }}</strong>
          </div>
          <button
            class="button dark full"
            type="submit"
            [disabled]="busy() || !ready() || !form.valid"
          >
            {{ busy() ? "Placing your order…" : "Place order →" }}
          </button>
          <p class="fine-print">
            {{
              ready()
                ? "Complete all required address fields to place your order."
                : "Checking current prices and availability…"
            }}
          </p>
        </aside>
      </form>
    }
  </div>`,
})
export class Checkout {
  postalPattern = /^[A-Za-z0-9][A-Za-z0-9 \-]{1,19}$/;
  cart = inject(CartService);
  api = inject(ApiService);
  router = inject(Router);
  error = signal("");
  busy = signal(false);
  ready = signal(false);
  address = {
    name: "",
    street: "",
    line2: "",
    city: "",
    region: "",
    postal: "",
    country: "",
  };
  payment = "COD";
  constructor() {
    void this.prepare();
  }
  async prepare() {
    try {
      await this.cart.refresh();
      this.ready.set(true);
    } catch (e) {
      this.error.set(errorMessage(e));
    }
  }
  async place() {
    if (this.busy() || !this.ready()) return;
    this.busy.set(true);
    this.error.set("");
    try {
      const total = this.cart.total();
      await this.cart.refresh();
      if (total !== this.cart.total())
        throw new Error(
          "Prices changed. Review the updated total and place your order again.",
        );
      const shippingAddress = Object.values(this.address)
        .map((s) => s.trim())
        .filter(Boolean)
        .join(", ");
      const order = await this.api.placeOrder({
        items: this.cart.items().map((i) => ({
          productId: i.product.id,
          size: i.size,
          quantity: i.quantity,
        })),
        shippingAddress,
        paymentMode: this.payment,
      });
      this.cart.clear();
      await this.router.navigate(["/orders", order.id], {
        queryParams: { placed: 1 },
      });
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
