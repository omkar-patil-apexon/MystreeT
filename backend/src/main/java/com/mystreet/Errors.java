package com.mystreet;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class Errors {
  public static Map<String, Object> body(String path, String error, String message) {
    return Map.of(
        "timestamp", Instant.now().toString(), "path", path, "error", error, "message", message);
  }

  public static void security(
      HttpServletRequest req, HttpServletResponse res, int status, String message)
      throws IOException {
    res.setStatus(status);
    res.setContentType("application/json");
    new ObjectMapper()
        .writeValue(
            res.getOutputStream(),
            body(req.getRequestURI(), status == 401 ? "UNAUTHORIZED" : "FORBIDDEN", message));
  }

  @ExceptionHandler(ApiException.class)
  ResponseEntity<?> api(ApiException ex, HttpServletRequest req) {
    return ResponseEntity.status(ex.status)
        .body(body(req.getRequestURI(), ex.status.name(), ex.getMessage()));
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<?> validation(MethodArgumentNotValidException ex, HttpServletRequest req) {
    String message =
        ex.getBindingResult().getFieldErrors().stream()
            .map(e -> e.getField() + " " + e.getDefaultMessage())
            .sorted()
            .findFirst()
            .orElse("Invalid input");
    return ResponseEntity.badRequest().body(body(req.getRequestURI(), "VALIDATION_ERROR", message));
  }

  @ExceptionHandler({
    HttpMessageNotReadableException.class,
    MethodArgumentTypeMismatchException.class
  })
  ResponseEntity<?> malformed(Exception ex, HttpServletRequest req) {
    return ResponseEntity.badRequest()
        .body(
            body(
                req.getRequestURI(), "VALIDATION_ERROR", "The request contains an invalid value."));
  }

  @ExceptionHandler(DataIntegrityViolationException.class)
  ResponseEntity<?> conflict(HttpServletRequest req) {
    return ResponseEntity.status(409)
        .body(
            body(
                req.getRequestURI(),
                "CONFLICT",
                "This record already exists or conflicts with existing data."));
  }

  @ExceptionHandler(Exception.class)
  ResponseEntity<?> unexpected(Exception ex, HttpServletRequest req) {
    if (ex instanceof org.springframework.web.ErrorResponse error) {
      int status = error.getStatusCode().value();
      return ResponseEntity.status(status)
          .body(
              body(
                  req.getRequestURI(),
                  "REQUEST_ERROR",
                  status == 404 ? "Endpoint not found." : "The request could not be processed."));
    }
    org.slf4j.LoggerFactory.getLogger(Errors.class).error("Unexpected API failure", ex);
    return ResponseEntity.internalServerError()
        .body(
            body(req.getRequestURI(), "INTERNAL_ERROR", "Something went wrong. Please try again."));
  }
}
