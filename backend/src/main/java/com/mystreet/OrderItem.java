package com.mystreet;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.*;

@Entity
@Table(name = "order_item")
public class OrderItem {
  @Id public UUID id = UUID.randomUUID();

  @ManyToOne(optional = false, fetch = FetchType.LAZY)
  @JoinColumn(name = "order_id")
  public PurchaseOrder order;

  @ManyToOne(optional = false, fetch = FetchType.LAZY)
  @JoinColumn(name = "product_id")
  public Product product;

  @Column(nullable = false)
  public String name;

  @Column(nullable = false, length = 2000)
  public String imageUrl;

  @Column(nullable = false)
  public String size;

  @Column(nullable = false)
  public int quantity;

  @Column(nullable = false, precision = 12, scale = 2)
  public BigDecimal unitPrice;
}
