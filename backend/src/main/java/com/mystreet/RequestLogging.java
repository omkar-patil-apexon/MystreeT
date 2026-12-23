package com.mystreet;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class RequestLogging extends OncePerRequestFilter {
  @Override
  protected void doFilterInternal(
      HttpServletRequest req, HttpServletResponse res, FilterChain chain)
      throws ServletException, IOException {
    long start = System.nanoTime();
    try {
      chain.doFilter(req, res);
    } finally {
      LoggerFactory.getLogger(RequestLogging.class)
          .info(
              "{} {} → {} ({} ms)",
              req.getMethod(),
              req.getRequestURI(),
              res.getStatus(),
              (System.nanoTime() - start) / 1000000);
    }
  }
}
