package com.mystreet;

import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.responses.*;
import org.springframework.context.annotation.*;

@Configuration
public class OpenApiConfig {
  @Bean
  OpenAPI documentation() {
    return new OpenAPI()
        .info(
            new Info()
                .title("MyStreeT API")
                .version("1.0")
                .description(
                    "Local sneaker store. First GET /api/auth/csrf to receive XSRF-TOKEN, then send"
                        + " it in X-XSRF-TOKEN on every POST/PUT/DELETE. Login sets an HttpOnly"
                        + " JSESSIONID cookie. Swagger sends CSRF automatically after the initial"
                        + " GET; use the same browser session. Prices are USD; sizes are US."
                        + " Payment modes COD and MOCK_UPI (MOCK is an alias) are simulated. Admin"
                        + " mutations check the database isAdmin flag."))
        .path(
            "/api/auth/logout",
            new PathItem()
                .post(
                    new Operation()
                        .summary("Invalidate the current session and clear authentication cookies")
                        .addTagsItem("auth-controller")
                        .responses(
                            new ApiResponses()
                                .addApiResponse(
                                    "204", new ApiResponse().description("Signed out")))));
  }
}
