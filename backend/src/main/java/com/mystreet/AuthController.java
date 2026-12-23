package com.mystreet;

import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  private final AuthService auth;
  private final SecurityContextRepository contexts;

  public AuthController(AuthService auth, SecurityContextRepository contexts) {
    this.auth = auth;
    this.contexts = contexts;
  }

  @GetMapping("/csrf")
  public Map<String, String> csrf(CsrfToken token) {
    return Map.of("token", token.getToken());
  }

  @PostMapping("/register")
  @ResponseStatus(HttpStatus.CREATED)
  public Api.UserView register(@Valid @RequestBody Api.Credentials input) {
    return auth.register(input);
  }

  @PostMapping("/login")
  public Api.UserView login(
      @Valid @RequestBody Api.Credentials input, HttpServletRequest req, HttpServletResponse res) {
    UserAccount user = auth.login(input);
    if (req.getSession(false) != null) req.changeSessionId();
    else req.getSession(true);
    var context = SecurityContextHolder.createEmptyContext();
    context.setAuthentication(
        UsernamePasswordAuthenticationToken.authenticated(user.id.toString(), null, List.of()));
    SecurityContextHolder.setContext(context);
    contexts.saveContext(context, req, res);
    return Api.UserView.of(user);
  }

  @GetMapping("/me")
  public Api.UserView me(Principal principal) {
    return Api.UserView.of(auth.current(principal.getName()));
  }
}
