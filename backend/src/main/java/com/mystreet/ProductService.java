package com.mystreet;

import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ProductService {
  private final ProductRepository products;

  public ProductService(ProductRepository products) {
    this.products = products;
  }

  public List<Api.ProductView> list(String brand, String size, String q) {
    return products.findByDeletedFalseOrderByCreatedAtAscNameAsc().stream()
        .filter(p -> brand == null || brand.isBlank() || p.brand.equalsIgnoreCase(brand))
        .filter(
            p -> size == null || size.isBlank() || List.of(p.sizesCsv.split(",")).contains(size))
        .filter(
            p ->
                q == null
                    || q.isBlank()
                    || (p.name + " " + p.brand)
                        .toLowerCase(Locale.ROOT)
                        .contains(q.toLowerCase(Locale.ROOT)))
        .map(Api.ProductView::of)
        .toList();
  }

  public Api.ProductView get(UUID id) {
    return Api.ProductView.of(find(id));
  }

  private Product find(UUID id) {
    return products
        .findByIdAndDeletedFalse(id)
        .orElseThrow(
            () -> new ApiException(HttpStatus.NOT_FOUND, "This sneaker is no longer available."));
  }

  @Transactional
  public Api.ProductView create(Api.ProductInput input) {
    return save(new Product(), input);
  }

  @Transactional
  public Api.ProductView update(UUID id, Api.ProductInput input) {
    Product p =
        products
            .lockById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));
    return save(p, input);
  }

  private Api.ProductView save(Product p, Api.ProductInput i) {
    p.name = i.name().trim();
    p.brand = i.brand().trim();
    p.description = i.description().trim();
    p.price = i.price();
    p.imageUrl = i.imageUrl();
    p.sizesCsv = String.join(",", new LinkedHashSet<>(i.sizes()));
    p.stockQty = i.stockQty();
    return Api.ProductView.of(products.save(p));
  }

  @Transactional
  public void delete(UUID id) {
    Product p =
        products
            .lockById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));
    p.deleted = true;
    products.save(p);
  }
}
