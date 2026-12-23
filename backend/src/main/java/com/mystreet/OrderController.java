package com.mystreet;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
  private final OrderService orders;

  public OrderController(OrderService orders) {
    this.orders = orders;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Api.OrderView place(Principal p, @Valid @RequestBody Api.OrderInput input) {
    return orders.place(p.getName(), input);
  }

  @GetMapping("/mine")
  public List<Api.OrderView> mine(Principal p) {
    return orders.mine(p.getName());
  }

  @GetMapping("/{id}")
  public Api.OrderView get(Principal p, @PathVariable UUID id) {
    return orders.get(p.getName(), id);
  }
}
