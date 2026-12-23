package com.mystreet;

import java.math.BigDecimal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class OrderService {
  private final OrderRepository orders;
  private final ProductRepository products;
  private final AuthService auth;

  public OrderService(OrderRepository orders, ProductRepository products, AuthService auth) {
    this.orders = orders;
    this.products = products;
    this.auth = auth;
  }

  @Transactional
  public Api.OrderView place(String userId, Api.OrderInput input) {
    PurchaseOrder order = new PurchaseOrder();
    order.user = auth.current(userId);
    order.shippingAddress = input.shippingAddress().trim();
    order.paymentMode = input.paymentMode();
    order.total = BigDecimal.ZERO;
    // Lock in a stable order to avoid deadlocks and prevent concurrent overselling.
    Map<UUID, Product> locked = new HashMap<>();
    input.items().stream()
        .map(Api.CartLine::productId)
        .distinct()
        .sorted()
        .forEach(
            id ->
                locked.put(
                    id,
                    products
                        .lockById(id)
                        .orElseThrow(
                            () ->
                                new ApiException(
                                    HttpStatus.CONFLICT,
                                    "A product in your bag is no longer available."))));
    for (Api.CartLine line : input.items()) {
      Product p = locked.get(line.productId());
      if (!List.of(p.sizesCsv.split(",")).contains(line.size()))
        throw new ApiException(
            HttpStatus.BAD_REQUEST, "Please choose an available size for " + p.name + ".");
      if (p.stockQty < line.quantity())
        throw new ApiException(
            HttpStatus.CONFLICT, "Not enough stock for " + p.name + ". Please update your bag.");
      p.stockQty -= line.quantity();
      OrderItem item = new OrderItem();
      item.order = order;
      item.product = p;
      item.name = p.name;
      item.imageUrl = p.imageUrl;
      item.size = line.size();
      item.quantity = line.quantity();
      item.unitPrice = p.price;
      order.items.add(item);
      order.total = order.total.add(p.price.multiply(BigDecimal.valueOf(line.quantity())));
    }
    return Api.OrderView.of(orders.save(order));
  }

  public List<Api.OrderView> mine(String userId) {
    return orders.findByUserIdOrderByCreatedAtDesc(UUID.fromString(userId)).stream()
        .map(Api.OrderView::of)
        .toList();
  }

  public Api.OrderView get(String userId, UUID id) {
    return Api.OrderView.of(
        orders
            .findByIdAndUserId(id, UUID.fromString(userId))
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found.")));
  }
}
