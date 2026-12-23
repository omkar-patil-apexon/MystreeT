import { Component, Input, OnChanges, SimpleChanges } from "@angular/core";
@Component({
  selector: "app-product-image",
  template: `<img
    [src]="failed ? '/images/placeholder.svg' : src"
    [alt]="alt"
    [loading]="eager ? 'eager' : 'lazy'"
    (error)="failed = true"
  />`,
  styles: [
    ":host { display: block; width: 100%; height: 100%; } img { width: 100%; height: 100%; object-fit: contain; display: block; }",
  ],
})
export class ProductImageComponent implements OnChanges {
  ngOnChanges(changes: SimpleChanges) {
    if (changes["src"]) this.failed = false;
  }
  @Input() src = "";
  @Input() alt = "";
  @Input() eager = false;
  failed = false;
}
