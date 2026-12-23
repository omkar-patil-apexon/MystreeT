package com.mystreet;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "orders")
public class PurchaseOrder {
  @Id public UUID id = UUID.randomUUID();

  @ManyToOne(optional = false, fetch = FetchType.LAZY)
  @JoinColumn(name = "user_id")
  public UserAccount user;

  @Column(nullable = false)
  public String status = "PLACED";

  @Column(nullable = false, length = 2000)
  public String shippingAddress;

  @Column(nullable = false)
  public String paymentMode;

  @Column(nullable = false, precision = 12, scale = 2)
  public BigDecimal total;

  @Column(nullable = false)
  public Instant createdAt = Instant.now();

  @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
  @OrderBy("name ASC")
  public List<OrderItem> items = new ArrayList<>();
}
