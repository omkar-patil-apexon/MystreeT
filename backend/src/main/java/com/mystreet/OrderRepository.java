package com.mystreet;

import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<PurchaseOrder, UUID> {
  List<PurchaseOrder> findByUserIdOrderByCreatedAtDesc(UUID userId);

  Optional<PurchaseOrder> findByIdAndUserId(UUID id, UUID userId);
}
