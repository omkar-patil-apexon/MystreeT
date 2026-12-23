import {
  Component,
  ElementRef,
  ViewChild,
  inject,
  signal,
} from "@angular/core";
import { CurrencyPipe } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ApiService, errorMessage } from "./api.service";
import { Product, ProductInput } from "./models";
import { ProductImageComponent } from "./shared";
@Component({
  selector: "app-admin",
  imports: [CurrencyPipe, FormsModule, ProductImageComponent],
  template: ` <div class="container page">
    <p class="eyebrow">THE COLLECTION, CONSIDERED</p>
    <div class="page-heading">
      <div>
        <h1>Manage products<span>.</span></h1>
        <p>Add a new classic. Fine-tune the details.</p>
      </div>
      <button class="button dark" (click)="edit()">+ Add product</button>
    </div>
    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }
    @if (message()) {
      <p class="success" role="status">{{ message() }}</p>
    }
    @if (editing()) {
      <section class="admin-editor" id="product-editor">
        <div class="page-heading">
          <h2>{{ editingId ? "Edit product" : "A new addition" }}</h2>
          <button
            class="text-button"
            (click)="editing.set(false)"
            [disabled]="busy()"
          >
            Cancel
          </button>
        </div>
        <form #form="ngForm" (ngSubmit)="form.valid && save()">
          <div class="form-row">
            <label
              >Product name<input
                name="name"
                [(ngModel)]="draft.name"
                required
                maxlength="150" /></label
            ><label
              >Brand<input
                name="brand"
                [(ngModel)]="draft.brand"
                required
                maxlength="80"
            /></label>
          </div>
          <label
            >Description<textarea
              name="description"
              [(ngModel)]="draft.description"
              required
              maxlength="4000"
              rows="3"
            ></textarea>
          </label>
          <div class="form-row three">
            <label
              >Price (USD)<input
                type="number"
                name="price"
                [(ngModel)]="draft.price"
                required
                min="0.01"
                max="999999.99"
                step="0.01" /></label
            ><label
              >Stock quantity<input
                type="number"
                name="stock"
                [(ngModel)]="draft.stockQty"
                required
                min="0"
                max="1000000"
                step="1" /></label
            ><label
              >US sizes (comma-separated)<input
                name="sizes"
                [(ngModel)]="sizes"
                required
                pattern="[0-9]{1,2}([.]5)?(, *[0-9]{1,2}([.]5)?)*"
                placeholder="7,8,9,10"
            /></label>
          </div>
          <label
            >Image URL<input
              name="image"
              [(ngModel)]="draft.imageUrl"
              required
              maxlength="2000"
              placeholder="https://… or /images/air.svg"
          /></label>
          <p class="fine-print">
            Use an HTTPS image URL or a bundled /images/ path. Sizes use US
            sizing. Stock is shared across sizes.
          </p>
          <button
            class="button dark"
            type="submit"
            [disabled]="busy() || !form.valid"
          >
            {{ busy() ? "Saving…" : "Save product" }}
          </button>
        </form>
      </section>
    }
    @if (loading()) {
      <div class="loading" role="status">Loading products…</div>
    } @else {
      <div class="table-wrap">
        <table>
          <caption class="sr-only">
            Product inventory
          </caption>
          <thead>
            <tr>
              <th scope="col">Product</th>
              <th scope="col">Brand</th>
              <th scope="col">Price</th>
              <th scope="col">Sizes (US)</th>
              <th scope="col">Stock</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (p of products(); track p.id) {
              <tr>
                <td>
                  <div class="table-product">
                    <div>
                      <app-product-image [src]="p.imageUrl" [alt]="p.name" />
                    </div>
                    <strong>{{ p.name }}</strong>
                  </div>
                </td>
                <td>{{ p.brand }}</td>
                <td>{{ p.price | currency }}</td>
                <td>{{ p.sizes.join(", ") }}</td>
                <td>
                  <span [class.text-danger]="!p.stockQty">{{
                    p.stockQty
                  }}</span>
                </td>
                <td>
                  <div class="table-actions">
                    <button class="text-button" (click)="edit(p)">
                      Edit<span class="sr-only"> {{ p.name }}</span></button
                    ><button
                      class="text-button danger"
                      (click)="deleting.set(p)"
                    >
                      Delete<span class="sr-only"> {{ p.name }}</span>
                    </button>
                  </div>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6">No products yet. Add your first pair above.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
    @if (deleting(); as p) {
      <dialog
        #deleteDialog
        aria-labelledby="delete-title"
        class="modal"
        (cancel)="deleting.set(null)"
      >
        <h2 id="delete-title">Remove {{ p.name }}?</h2>
        <p>
          This removes the product from the catalog. Existing orders keep their
          original details.
        </p>
        <div class="modal-actions">
          <button
            class="button"
            (click)="deleting.set(null)"
            [disabled]="busy()"
          >
            Keep product</button
          ><button
            class="button danger-button"
            (click)="remove(p)"
            [disabled]="busy()"
          >
            {{ busy() ? "Removing…" : "Delete product" }}
          </button>
        </div>
      </dialog>
    }
  </div>`,
})
export class Admin {
  @ViewChild("deleteDialog") set dialog(
    element: ElementRef<HTMLDialogElement> | undefined,
  ) {
    element?.nativeElement.showModal();
  }
  api = inject(ApiService);
  products = signal<Product[]>([]);
  loading = signal(true);
  error = signal("");
  message = signal("");
  editing = signal(false);
  deleting = signal<Product | null>(null);
  busy = signal(false);
  editingId: string | undefined;
  sizes = "7,8,9,10";
  draft: ProductInput = this.blank();
  blank(): ProductInput {
    return {
      name: "",
      brand: "",
      description: "",
      price: 0,
      imageUrl: "/images/air.svg",
      sizes: [],
      stockQty: 0,
    };
  }
  constructor() {
    void this.load();
  }
  async load() {
    this.loading.set(true);
    try {
      this.products.set(await this.api.products());
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.loading.set(false);
    }
  }
  edit(p?: Product) {
    this.editingId = p?.id;
    this.draft = p
      ? {
          name: p.name,
          brand: p.brand,
          description: p.description,
          price: p.price,
          imageUrl: p.imageUrl,
          sizes: [...p.sizes],
          stockQty: p.stockQty,
        }
      : this.blank();
    this.sizes = p?.sizes.join(",") || "7,8,9,10";
    this.editing.set(true);
    this.error.set("");
    this.message.set("");
    setTimeout(() =>
      document
        .getElementById("product-editor")
        ?.scrollIntoView({ behavior: "smooth" }),
    );
  }
  async save() {
    this.busy.set(true);
    this.error.set("");
    try {
      await this.api.saveProduct(
        { ...this.draft, sizes: this.sizes.split(",").map((s) => s.trim()) },
        this.editingId,
      );
      this.editing.set(false);
      this.message.set("Product saved. Your collection is up to date.");
      await this.load();
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
  async remove(p: Product) {
    this.busy.set(true);
    this.error.set("");
    try {
      await this.api.deleteProduct(p.id);
      this.deleting.set(null);
      if (this.editingId === p.id) this.editing.set(false);
      this.message.set("Product removed from the collection.");
      await this.load();
    } catch (e) {
      this.deleting.set(null);
      this.error.set(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
