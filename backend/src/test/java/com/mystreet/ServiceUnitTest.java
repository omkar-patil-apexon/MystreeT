package com.mystreet;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.math.BigDecimal;
import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class ServiceUnitTest {
  @Mock UserRepository users;
  @Mock PasswordEncoder encoder;
  @Mock ProductRepository products;
  @Mock OrderRepository orders;

  @Test
  void registrationNeverGrantsAdminAndEncodesPassword() {
    when(encoder.encode("Password123")).thenReturn("encoded");
    when(users.saveAndFlush(any())).thenAnswer(i -> i.getArgument(0));
    var result =
        new AuthService(users, encoder)
            .register(new Api.Credentials("USER@EXAMPLE.COM", "Password123"));
    assertThat(result.isAdmin()).isFalse();
    assertThat(result.email()).isEqualTo("user@example.com");
    var capture = ArgumentCaptor.forClass(UserAccount.class);
    verify(users).saveAndFlush(capture.capture());
    assertThat(capture.getValue().passwordHash).isEqualTo("encoded");
  }

  @Test
  void missingAndNonAdminUsersDenied() {
    var service = new AuthService(users, encoder);
    assertThatThrownBy(() -> service.current(null)).isInstanceOf(ApiException.class);
    assertThatThrownBy(() -> service.current(UUID.randomUUID().toString()))
        .isInstanceOf(ApiException.class);
    var user = new UserAccount();
    when(users.findById(user.id)).thenReturn(Optional.of(user));
    assertThatThrownBy(() -> service.requireAdmin(user.id.toString()))
        .isInstanceOf(ApiException.class);
  }

  @Test
  void productFiltersMatchWholeSizesNotSubstrings() {
    Product p = new Product();
    p.name = "Runner";
    p.brand = "Nike";
    p.sizesCsv = "9,10";
    p.price = new BigDecimal("20.00");
    when(products.findByDeletedFalseOrderByCreatedAtAscNameAsc()).thenReturn(List.of(p));
    var service = new ProductService(products);
    assertThat(service.list("nike", "9", "run")).hasSize(1);
    assertThat(service.list(null, "1", null)).isEmpty();
    assertThat(service.list("", "", "")).hasSize(1);
  }

  @Test
  void missingProductUpdatesAndDeletesReturnNotFound() {
    var service = new ProductService(products);
    UUID id = UUID.randomUUID();
    assertThatThrownBy(() -> service.update(id, null)).isInstanceOf(ApiException.class);
    assertThatThrownBy(() -> service.delete(id)).isInstanceOf(ApiException.class);
  }

  @Test
  void orderUsesStoredPriceAndCopiesProductSnapshot() {
    AuthService auth = mock(AuthService.class);
    UserAccount user = new UserAccount();
    when(auth.current(user.id.toString())).thenReturn(user);
    Product p = new Product();
    p.name = "Original";
    p.price = new BigDecimal("12.34");
    p.stockQty = 5;
    p.sizesCsv = "9";
    when(products.lockById(p.id)).thenReturn(Optional.of(p));
    when(orders.save(any())).thenAnswer(i -> i.getArgument(0));
    var order =
        new OrderService(orders, products, auth)
            .place(
                user.id.toString(),
                new Api.OrderInput(
                    List.of(new Api.CartLine(p.id, "9", 2)),
                    "Alex, 10 Main Street, Boston",
                    "COD"));
    assertThat(order.total()).isEqualByComparingTo("24.68");
    assertThat(order.items().getFirst().name()).isEqualTo("Original");
    assertThat(p.stockQty).isEqualTo(3);
  }
}
