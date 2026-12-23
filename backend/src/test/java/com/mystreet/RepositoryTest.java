package com.mystreet;

import static org.assertj.core.api.Assertions.*;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;

@DataJpaTest
@ActiveProfiles("dev")
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class RepositoryTest {
  @Autowired UserRepository users;
  @Autowired ProductRepository products;
  @Autowired OrderRepository orders;

  @Test
  void userEmailMustBeUnique() {
    UserAccount first = new UserAccount();
    first.email = "repo@example.com";
    first.passwordHash = "hash";
    users.saveAndFlush(first);
    UserAccount second = new UserAccount();
    second.email = first.email;
    second.passwordHash = "other";
    assertThatThrownBy(() -> users.saveAndFlush(second))
        .isInstanceOf(DataIntegrityViolationException.class);
  }

  @Test
  void deletedProductsAreExcludedButPreserved() {
    Product p = new Product();
    p.name = "Repo";
    p.brand = "Test";
    p.description = "Test product";
    p.price = new BigDecimal("20.00");
    p.sizesCsv = "9";
    p.imageUrl = "/images/air.svg";
    p.stockQty = 1;
    products.saveAndFlush(p);
    assertThat(products.findByIdAndDeletedFalse(p.id)).isPresent();
    p.deleted = true;
    products.saveAndFlush(p);
    assertThat(products.findByIdAndDeletedFalse(p.id)).isEmpty();
    assertThat(products.findById(p.id)).isPresent();
  }

  @Test
  void orderQueriesAreScopedToOwner() {
    UserAccount u = new UserAccount();
    u.email = "owner@example.com";
    u.passwordHash = "hash";
    users.saveAndFlush(u);
    PurchaseOrder o = new PurchaseOrder();
    o.user = u;
    o.total = new BigDecimal("20.00");
    o.paymentMode = "COD";
    o.shippingAddress = "10 Main Street, Boston";
    orders.saveAndFlush(o);
    assertThat(orders.findByUserIdOrderByCreatedAtDesc(u.id)).hasSize(1);
    assertThat(orders.findByIdAndUserId(o.id, java.util.UUID.randomUUID())).isEmpty();
  }
}
