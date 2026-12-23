package com.mystreet;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.*;
import java.util.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
class ApiIntegrationTest {
  @Autowired MockMvc mvc;
  @Autowired ObjectMapper json;
  @Autowired UserRepository users;
  @Autowired ProductRepository products;
  private final String password = "Password123!";

  private String credentials(String email) throws Exception {
    return json.writeValueAsString(Map.of("email", email, "password", password));
  }

  private MockHttpSession customer() throws Exception {
    String email = UUID.randomUUID() + "@test.com";
    mvc.perform(
            post("/api/auth/register")
                .with(csrf())
                .contentType("application/json")
                .content(credentials(email)))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.isAdmin").value(false));
    return (MockHttpSession)
        mvc.perform(
                post("/api/auth/login")
                    .with(csrf())
                    .contentType("application/json")
                    .content(credentials(email)))
            .andExpect(status().isOk())
            .andReturn()
            .getRequest()
            .getSession();
  }

  private MockHttpSession admin() throws Exception {
    return (MockHttpSession)
        mvc.perform(
                post("/api/auth/login")
                    .with(csrf())
                    .contentType("application/json")
                    .content("{\"email\":\"admin@mystreet.com\",\"password\":\"AdminLocal123!\"}"))
            .andExpect(status().isOk())
            .andReturn()
            .getRequest()
            .getSession();
  }

  private String productBody(int stock) {
    return "{\"name\":\"Test sneaker\",\"brand\":\"Test\",\"description\":\"A comfortable test"
               + " sneaker\",\"price\":49.95,\"imageUrl\":\"/images/air.svg\",\"sizes\":[\"8\",\"9\"],\"stockQty\":"
        + stock
        + "}";
  }

  private String createProduct(int stock) throws Exception {
    return json.readTree(
            mvc.perform(
                    post("/api/products")
                        .session(admin())
                        .with(csrf())
                        .contentType("application/json")
                        .content(productBody(stock)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString())
        .get("id")
        .asText();
  }

  private String orderBody(String id, int quantity, String size) {
    return "{\"items\":[{\"productId\":\""
        + id
        + "\",\"size\":\""
        + size
        + "\",\"quantity\":"
        + quantity
        + "}],\"shippingAddress\":\"Alex, 10 Main Street, Boston 02110,"
        + " USA\",\"paymentMode\":\"MOCK_UPI\"}";
  }

  @Test
  void seededCatalogAndFilters() throws Exception {
    mvc.perform(get("/api/products"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.length()").value(org.hamcrest.Matchers.greaterThanOrEqualTo(8)));
    mvc.perform(get("/api/products?brand=Nike&size=9&q=air"))
        .andExpect(jsonPath("$[0].name").value("Air Max 90"));
    mvc.perform(get("/api/products?brand=Nike&size=99")).andExpect(jsonPath("$.length()").value(0));
    mvc.perform(get("/api/products?brand=unknown")).andExpect(jsonPath("$.length()").value(0));
    mvc.perform(get("/api/products?q=unfindable")).andExpect(jsonPath("$.length()").value(0));
  }

  @Test
  void missingAndMalformedProductsUseStructuredErrors() throws Exception {
    mvc.perform(get("/api/products/" + UUID.randomUUID()))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.path").exists())
        .andExpect(jsonPath("$.timestamp").exists());
    mvc.perform(get("/api/products/not-a-uuid"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.error").value("VALIDATION_ERROR"));
  }

  @Test
  void registrationHashesPasswordAndRejectsDuplicates() throws Exception {
    String email = UUID.randomUUID() + "@test.com";
    mvc.perform(
            post("/api/auth/register")
                .with(csrf())
                .contentType("application/json")
                .content(credentials(email.toUpperCase())))
        .andExpect(status().isCreated());
    assertThat(users.findByEmail(email).orElseThrow().passwordHash)
        .startsWith("$2a$")
        .isNotEqualTo(password);
    mvc.perform(
            post("/api/auth/register")
                .with(csrf())
                .contentType("application/json")
                .content(credentials(email)))
        .andExpect(status().isConflict());
  }

  @Test
  void rejectsInvalidRegistrationAndAdminInjection() throws Exception {
    mvc.perform(
            post("/api/auth/register")
                .with(csrf())
                .contentType("application/json")
                .content("{\"email\":\"bad\",\"password\":\"x\"}"))
        .andExpect(status().isBadRequest());
    mvc.perform(
            post("/api/auth/register")
                .with(csrf())
                .contentType("application/json")
                .content(
                    "{\"email\":\"inject@test.com\",\"password\":\"Password123\",\"isAdmin\":true}"))
        .andExpect(status().isBadRequest());
  }

  @Test
  void rejectsIncorrectLogin() throws Exception {
    mvc.perform(
            post("/api/auth/login")
                .with(csrf())
                .contentType("application/json")
                .content(credentials("missing@test.com")))
        .andExpect(status().isUnauthorized());
    mvc.perform(
            post("/api/auth/login")
                .with(csrf())
                .contentType("application/json")
                .content(credentials("admin@mystreet.com")))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void sessionSurvivesRequestsAndLogoutInvalidatesIt() throws Exception {
    MockHttpSession session = customer();
    mvc.perform(get("/api/auth/me").session(session))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.passwordHash").doesNotExist());
    mvc.perform(post("/api/auth/logout").session(session).with(csrf()))
        .andExpect(status().isNoContent());
    assertThat(session.isInvalid()).isTrue();
    mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
  }

  @Test
  @org.springframework.test.annotation.DirtiesContext(
      methodMode = org.springframework.test.annotation.DirtiesContext.MethodMode.BEFORE_METHOD)
  void csrfRequiredForMutations() throws Exception {
    mvc.perform(get("/api/auth/csrf"))
        .andExpect(status().isOk())
        .andExpect(cookie().exists("XSRF-TOKEN"))
        .andExpect(jsonPath("$.token").exists());
    mvc.perform(
            post("/api/auth/login")
                .contentType("application/json")
                .content(credentials("test@test.com")))
        .andExpect(status().isForbidden());
  }

  @Test
  void adminCanCreateReadUpdateDeleteProducts() throws Exception {
    MockHttpSession session = admin();
    String id = createProduct(7);
    mvc.perform(get("/api/products/" + id)).andExpect(jsonPath("$.stockQty").value(7));
    mvc.perform(
            put("/api/products/" + id)
                .session(session)
                .with(csrf())
                .contentType("application/json")
                .content(productBody(12)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.stockQty").value(12));
    mvc.perform(delete("/api/products/" + id).session(session).with(csrf()))
        .andExpect(status().isNoContent());
    mvc.perform(get("/api/products/" + id)).andExpect(status().isNotFound());
  }

  @Test
  void nonAdminCannotMutateProducts() throws Exception {
    var session = customer();
    String id = "00000000-0000-0000-0000-000000000001";
    mvc.perform(
            post("/api/products")
                .session(session)
                .with(csrf())
                .contentType("application/json")
                .content(productBody(1)))
        .andExpect(status().isForbidden());
    mvc.perform(
            put("/api/products/" + id)
                .session(session)
                .with(csrf())
                .contentType("application/json")
                .content(productBody(1)))
        .andExpect(status().isForbidden());
    mvc.perform(delete("/api/products/" + id).session(session).with(csrf()))
        .andExpect(status().isForbidden());
    mvc.perform(
            post("/api/products")
                .with(csrf())
                .contentType("application/json")
                .content(productBody(1)))
        .andExpect(status().isUnauthorized());
  }

  @Test
  void validatesProductInput() throws Exception {
    mvc.perform(
            post("/api/products")
                .session(admin())
                .with(csrf())
                .contentType("application/json")
                .content(productBody(-1)))
        .andExpect(status().isBadRequest());
    mvc.perform(
            post("/api/products")
                .session(admin())
                .with(csrf())
                .contentType("application/json")
                .content(productBody(1).replace("/images/air.svg", "javascript:alert(1)")))
        .andExpect(status().isBadRequest());
  }

  @Test
  void checkoutPersistsOrderAndDecrementsStock() throws Exception {
    var session = customer();
    String product = createProduct(10);
    JsonNode order =
        json.readTree(
            mvc.perform(
                    post("/api/orders")
                        .session(session)
                        .with(csrf())
                        .contentType("application/json")
                        .content(orderBody(product, 2, "9")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PLACED"))
                .andExpect(jsonPath("$.total").value(99.90))
                .andReturn()
                .getResponse()
                .getContentAsString());
    mvc.perform(get("/api/orders/mine").session(session))
        .andExpect(jsonPath("$[0].id").value(order.get("id").asText()));
    mvc.perform(get("/api/orders/" + order.get("id").asText()).session(session))
        .andExpect(jsonPath("$.items[0].name").value("Test sneaker"));
    mvc.perform(get("/api/products/" + product)).andExpect(jsonPath("$.stockQty").value(8));
    mvc.perform(get("/api/orders/" + order.get("id").asText()).session(customer()))
        .andExpect(status().isNotFound());
    mvc.perform(delete("/api/products/" + product).session(admin()).with(csrf()))
        .andExpect(status().isNoContent());
    mvc.perform(get("/api/orders/" + order.get("id").asText()).session(session))
        .andExpect(jsonPath("$.items[0].name").value("Test sneaker"));
  }

  @Test
  void rejectsInvalidCheckoutAndInsufficientStockWithoutMutation() throws Exception {
    var session = customer();
    String product = createProduct(1);
    mvc.perform(
            post("/api/orders")
                .session(session)
                .with(csrf())
                .contentType("application/json")
                .content(orderBody(product, 2, "9")))
        .andExpect(status().isConflict());
    mvc.perform(
            post("/api/orders")
                .session(session)
                .with(csrf())
                .contentType("application/json")
                .content(orderBody(product, 1, "99")))
        .andExpect(status().isBadRequest());
    mvc.perform(
            post("/api/orders")
                .session(session)
                .with(csrf())
                .contentType("application/json")
                .content(orderBody(product, 0, "9")))
        .andExpect(status().isBadRequest());
    mvc.perform(
            post("/api/orders")
                .session(session)
                .with(csrf())
                .contentType("application/json")
                .content(orderBody(UUID.randomUUID().toString(), 1, "9")))
        .andExpect(status().isConflict());
    mvc.perform(
            post("/api/orders")
                .with(csrf())
                .contentType("application/json")
                .content(orderBody(product, 1, "9")))
        .andExpect(status().isUnauthorized());
    mvc.perform(get("/api/products/" + product)).andExpect(jsonPath("$.stockQty").value(1));
    mvc.perform(get("/api/orders/mine").session(session))
        .andExpect(jsonPath("$.length()").value(0));
  }

  @Test
  void wholeOrderRollsBackIfLaterLineFails() throws Exception {
    String product = createProduct(3);
    var session = customer();
    var body =
        Map.of(
            "items",
            List.of(
                Map.of("productId", product, "size", "9", "quantity", 2),
                Map.of("productId", product, "size", "8", "quantity", 2)),
            "shippingAddress",
            "Alex, 10 Main Street, Boston 02110, USA",
            "paymentMode",
            "COD");
    mvc.perform(
            post("/api/orders")
                .session(session)
                .with(csrf())
                .contentType("application/json")
                .content(json.writeValueAsString(body)))
        .andExpect(status().isConflict());
    mvc.perform(get("/api/products/" + product)).andExpect(jsonPath("$.stockQty").value(3));
  }

  @Test
  void apiDocumentationAvailable() throws Exception {
    mvc.perform(get("/v3/api-docs"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.paths['/api/orders']").exists());
  }
}
