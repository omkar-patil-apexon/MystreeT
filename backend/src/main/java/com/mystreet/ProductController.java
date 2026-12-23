package com.mystreet;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
public class ProductController {
  private final ProductService products;
  private final AuthService auth;

  public ProductController(ProductService products, AuthService auth) {
    this.products = products;
    this.auth = auth;
  }

  @GetMapping
  public List<Api.ProductView> list(
      @RequestParam(required = false) String brand,
      @RequestParam(required = false) String size,
      @RequestParam(required = false) String q) {
    return products.list(brand, size, q);
  }

  @GetMapping("/{id}")
  public Api.ProductView get(@PathVariable UUID id) {
    return products.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Api.ProductView create(Principal p, @Valid @RequestBody Api.ProductInput input) {
    auth.requireAdmin(p.getName());
    return products.create(input);
  }

  @PutMapping("/{id}")
  public Api.ProductView update(
      Principal p, @PathVariable UUID id, @Valid @RequestBody Api.ProductInput input) {
    auth.requireAdmin(p.getName());
    return products.update(id, input);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(Principal p, @PathVariable UUID id) {
    auth.requireAdmin(p.getName());
    products.delete(id);
  }
}
