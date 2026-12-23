package com.mystreet;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

public final class Api {
  private Api() {}

  public record Credentials(
      @NotBlank @Email @Size(max = 254) String email,
      @NotBlank @Size(min = 8, max = 72) String password) {}

  public record UserView(UUID id, String email, boolean isAdmin) {
    static UserView of(UserAccount user) {
      return new UserView(user.id, user.email, user.isAdmin);
    }
  }

  public record ProductInput(
      @NotBlank @Size(max = 150) String name,
      @NotBlank @Size(max = 80) String brand,
      @NotBlank @Size(max = 4000) String description,
      @NotNull @DecimalMin("0.01") @DecimalMax("999999.99") @Digits(integer = 6, fraction = 2)
          BigDecimal price,
      @NotBlank
          @Size(max = 2000)
          @Pattern(
              regexp = "^(https?://[^\\s]+|/images/[a-zA-Z0-9._-]+)$",
              message = "must be an http(s) URL or a local /images/ path")
          String imageUrl,
      @NotEmpty @Size(max = 30)
          List<
                  @NotBlank
                  @Pattern(
                      regexp = "[0-9]{1,2}(\\.5)?",
                      message = "must be a US size, e.g. 9 or 9.5")
                  String>
              sizes,
      @Min(0) @Max(1000000) int stockQty) {}

  public record ProductView(
      UUID id,
      String name,
      String brand,
      String description,
      BigDecimal price,
      String imageUrl,
      List<String> sizes,
      int stockQty) {
    static ProductView of(Product p) {
      return new ProductView(
          p.id,
          p.name,
          p.brand,
          p.description,
          p.price,
          p.imageUrl,
          List.of(p.sizesCsv.split(",")),
          p.stockQty);
    }
  }

  public record CartLine(
      @NotNull UUID productId, @NotBlank String size, @Min(1) @Max(99) int quantity) {}

  public record OrderInput(
      @NotEmpty @Size(max = 100) List<@Valid CartLine> items,
      @NotBlank @Size(min = 15, max = 2000) String shippingAddress,
      @NotBlank @Pattern(regexp = "COD|MOCK|MOCK_UPI") String paymentMode) {}

  public record ItemView(
      UUID productId,
      String name,
      String imageUrl,
      String size,
      int quantity,
      BigDecimal unitPrice) {}

  public record OrderView(
      UUID id,
      String status,
      String shippingAddress,
      String paymentMode,
      BigDecimal total,
      Instant createdAt,
      List<ItemView> items) {
    static OrderView of(PurchaseOrder o) {
      return new OrderView(
          o.id,
          o.status,
          o.shippingAddress,
          o.paymentMode,
          o.total,
          o.createdAt,
          o.items.stream()
              .map(
                  i ->
                      new ItemView(
                          i.product.id, i.name, i.imageUrl, i.size, i.quantity, i.unitPrice))
              .toList());
    }
  }
}
