package com.mystreet;

import jakarta.persistence.LockModeType;
import java.util.*;
import org.springframework.data.jpa.repository.*;

public interface ProductRepository extends JpaRepository<Product, UUID> {
  List<Product> findByDeletedFalseOrderByCreatedAtAscNameAsc();

  Optional<Product> findByIdAndDeletedFalse(UUID id);

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select p from Product p where p.id = :id and p.deleted = false")
  Optional<Product> lockById(UUID id);
}
