import { Component, computed, inject, signal } from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { ApiService, errorMessage } from "./api.service";
import { Product } from "./models";
import { ProductImageComponent } from "./shared";
@Component({
  selector: "app-catalog",
  imports: [CurrencyPipe, FormsModule, RouterLink, ProductImageComponent],
  template: `
    <section class="hero container">
      <div class="hero-copy">
        <p class="eyebrow">
          <span class="little-line"></span> THE EVERYDAY COLLECTION
        </p>
        <h1>Your street.<br />Your <em>statement.</em></h1>
        <p class="hero-description">
          Timeless icons. Fresh perspectives.<br />Find the pair that feels like
          you.
        </p>
        <a class="button dark" href="#collection"
          >Explore the collection <span>↗</span></a
        >
        <p class="hero-footnote">Curated classics. Ready for your rotation.</p>
      </div>
      <div class="hero-art">
        <span class="hero-ring"></span
        ><span class="hero-caption">EVERY STEP, YOUR OWN.</span
        ><img
          src="/images/hero.svg"
          alt="Illustration of an ivory sneaker with forest green details"
          fetchpriority="high"
        />
        <div class="hero-label">
          <span>THE EVERYDAY ICON</span
          ><strong>Made for your next move.</strong>
        </div>
        <span class="hero-plus">✳</span>
      </div>
    </section>
    <section class="collection container" id="collection">
      <div class="section-heading">
        <div>
          <p class="eyebrow">FIND YOUR ROTATION</p>
          <h2>The sneaker edit<span>.</span></h2>
        </div>
        <p>Good design. Great company.</p>
      </div>
      <div class="filters">
        <label class="search-label"
          ><svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 5 5" /></svg
          ><input
            type="search"
            placeholder="Search sneakers…"
            aria-label="Search sneakers"
            [ngModel]="query()"
            (ngModelChange)="query.set($event); sync()" /></label
        ><label
          >Brand<select
            aria-label="Filter by brand"
            [ngModel]="brand()"
            (ngModelChange)="brand.set($event); sync()"
          >
            <option value="">All brands</option>
            @for (b of brands(); track b) {
              <option [value]="b">{{ b }}</option>
            }
          </select></label
        ><label
          >US size<select
            aria-label="Filter by size"
            [ngModel]="size()"
            (ngModelChange)="size.set($event); sync()"
          >
            <option value="">All sizes</option>
            @for (s of sizes(); track s) {
              <option [value]="s">{{ s }}</option>
            }
          </select></label
        >
        @if (query() || brand() || size()) {
          <button class="text-button" (click)="reset()">Clear filters</button>
        }
      </div>
      <div class="results-line" aria-live="polite">
        <span>{{ filtered().length }} sneakers in the edit</span
        ><span>All sizes shown in US</span>
      </div>
      @if (loading()) {
        <div class="loading" role="status">Finding your next pair…</div>
      } @else if (error()) {
        <div class="empty-state">
          <h3>We couldn’t load the collection.</h3>
          <p role="alert">{{ error() }}</p>
          <button class="button" (click)="load()">Try again</button>
        </div>
      } @else if (!filtered().length) {
        <div class="empty-state">
          <h3>No pairs found.</h3>
          <p>Try a different brand, size, or search.</p>
          <button class="button" (click)="reset()">Reset filters</button>
        </div>
      } @else {
        <div class="product-grid">
          @for (p of pageItems(); track p.id) {
            <a [routerLink]="['/products', p.id]" class="product-card"
              ><div class="product-visual">
                <span class="product-tag">{{ p.brand }}</span>
                @if (!p.stockQty) {
                  <span class="sold-out">Sold out</span>
                }
                <app-product-image [src]="p.imageUrl" [alt]="p.name" /><span
                  class="card-arrow"
                  aria-hidden="true"
                  >↗</span
                >
              </div>
              <div class="product-info">
                <div>
                  <span class="brand">{{ p.brand }}</span>
                  <h3>{{ p.name }}</h3>
                  <p>{{ p.sizes.length }} sizes · Everyday essentials</p>
                </div>
                <strong>{{ p.price | currency }}</strong>
              </div></a
            >
          }
        </div>
        @if (pages() > 1) {
          <nav class="pagination" aria-label="Collection pages">
            <button
              class="button"
              (click)="changePage(currentPage() - 1)"
              [disabled]="currentPage() === 1"
            >
              ← Previous page
            </button>
            <span aria-live="polite"
              >Page {{ currentPage() }} of {{ pages() }}</span
            >
            <button
              class="button"
              (click)="changePage(currentPage() + 1)"
              [disabled]="currentPage() === pages()"
            >
              Next page →
            </button>
          </nav>
        }
      }
    </section>
    <section class="brand-note container">
      <span class="asterisk">✳</span>
      <h2>Less noise.<br />More <em>you.</em></h2>
      <p>
        At MyStreeT, we love sneakers and the stories they carry. A considered
        collection of classics, made easy to explore.
      </p>
    </section>
  `,
})
export class Catalog {
  api = inject(ApiService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  products = signal<Product[]>([]);
  loading = signal(true);
  error = signal("");
  query = signal("");
  brand = signal("");
  size = signal("");
  brands = computed(() =>
    [...new Set(this.products().map((p) => p.brand))].sort(),
  );
  sizes = computed(() =>
    [...new Set(this.products().flatMap((p) => p.sizes))].sort(
      (a, b) => +a - +b,
    ),
  );
  filtered = computed(() =>
    this.products().filter(
      (p) =>
        (!this.brand() || p.brand === this.brand()) &&
        (!this.size() || p.sizes.includes(this.size())) &&
        (p.name + " " + p.brand)
          .toLowerCase()
          .includes(this.query().toLowerCase()),
    ),
  );
  page = signal(1);
  pages = computed(() => Math.max(1, Math.ceil(this.filtered().length / 8)));
  currentPage = computed(() => Math.min(this.page(), this.pages()));
  pageItems = computed(() =>
    this.filtered().slice((this.currentPage() - 1) * 8, this.currentPage() * 8),
  );
  constructor() {
    this.route.queryParamMap.subscribe((p) => {
      this.query.set(p.get("q") || "");
      this.brand.set(p.get("brand") || "");
      this.size.set(p.get("size") || "");
      const page = Number(p.get("page"));
      this.page.set(Number.isInteger(page) && page > 0 ? page : 1);
    });
    void this.load();
  }
  async load() {
    this.loading.set(true);
    this.error.set("");
    try {
      this.products.set(await this.api.products());
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }
  changePage(page: number) {
    this.page.set(page);
    this.sync(false);
    document
      .getElementById("collection")
      ?.scrollIntoView({ behavior: "smooth" });
  }
  sync(resetPage = true) {
    if (resetPage) this.page.set(1);
    void this.router.navigate([], {
      queryParams: {
        q: this.query() || null,
        brand: this.brand() || null,
        size: this.size() || null,
        page: this.page() > 1 ? this.page() : null,
      },
      replaceUrl: true,
    });
  }
  reset() {
    this.query.set("");
    this.brand.set("");
    this.size.set("");
    this.sync();
  }
}
