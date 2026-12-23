package com.mystreet;

import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
  private final UserRepository users;
  private final PasswordEncoder encoder;

  public AuthService(UserRepository users, PasswordEncoder encoder) {
    this.users = users;
    this.encoder = encoder;
  }

  @Transactional
  public Api.UserView register(Api.Credentials input) {
    validatePassword(input.password());
    String email = input.email().trim().toLowerCase(Locale.ROOT);
    if (users.findByEmail(email).isPresent())
      throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
    UserAccount user = new UserAccount();
    user.email = email;
    user.passwordHash = encoder.encode(input.password());
    return Api.UserView.of(users.saveAndFlush(user));
  }

  public UserAccount login(Api.Credentials input) {
    validatePassword(input.password());
    UserAccount user =
        users
            .findByEmail(input.email().trim().toLowerCase(Locale.ROOT))
            .orElseThrow(
                () -> new ApiException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect."));
    if (!encoder.matches(input.password(), user.passwordHash))
      throw new ApiException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect.");
    return user;
  }

  private void validatePassword(String password) {
    if (password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
      throw new ApiException(HttpStatus.BAD_REQUEST, "Password must be at most 72 UTF-8 bytes.");
  }

  public UserAccount current(String id) {
    if (id == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Please sign in to continue.");
    return users
        .findById(UUID.fromString(id))
        .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Please sign in again."));
  }

  public void requireAdmin(String id) {
    if (!current(id).isAdmin)
      throw new ApiException(HttpStatus.FORBIDDEN, "Administrator access is required.");
  }
}
