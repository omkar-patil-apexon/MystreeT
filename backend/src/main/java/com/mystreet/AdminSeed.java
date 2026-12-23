package com.mystreet;

import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeed implements CommandLineRunner {
  private final UserRepository users;
  private final PasswordEncoder encoder;
  private final String email, password;

  public AdminSeed(
      UserRepository users,
      PasswordEncoder encoder,
      @Value("${app.admin-email}") String email,
      @Value("${app.admin-password}") String password) {
    this.users = users;
    this.encoder = encoder;
    this.email = email;
    this.password = password;
  }

  public void run(String... args) {
    String normalized = email.toLowerCase(Locale.ROOT);
    if (users.findByEmail(normalized).isEmpty()) {
      if (password.length() < 8 || password.length() > 72)
        throw new IllegalArgumentException("Admin password must have 8–72 characters.");
      UserAccount user = new UserAccount();
      user.email = normalized;
      user.passwordHash = encoder.encode(password);
      user.isAdmin = true;
      users.save(user);
    }
  }
}
