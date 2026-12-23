package com.mystreet;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Entity
@Table(name = "product")
public class Product {
  @Id public UUID id = UUID.randomUUID();

  @Column(nullable = false)
  public String name;

  @Column(nullable = false)
  public String brand;

  @Column(nullable = false, length = 4000)
  public String description;

  @Column(nullable = false, precision = 12, scale = 2)
  public BigDecimal price;

  @Column(nullable = false, length = 2000)
  public String imageUrl;

  @Column(nullable = false)
  public String sizesCsv;

  @Column(nullable = false)
  public int stockQty;

  @Column(nullable = false)
  public boolean deleted;

  @Column(nullable = false)
  public Instant createdAt = Instant.now();
}
