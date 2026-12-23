import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AuthService } from "./auth.service";
import { errorMessage } from "./api.service";
@Component({
  selector: "app-auth",
  imports: [FormsModule, RouterLink],
  template: ` <div class="container auth-page">
    <div class="auth-story">
      <p class="eyebrow">WELCOME TO YOUR STREET</p>
      <h1>Good things<br />start with<br /><em>a first step.</em></h1>
      <p>Your favorite pairs. Your everyday stories.</p>
      <img src="/images/hero.svg" alt="Illustrated everyday sneaker" />
    </div>
    <section class="auth-panel">
      <p class="eyebrow">MY STREET. MY ACCOUNT.</p>
      <h2>{{ register() ? "Make yourself at home." : "Welcome back." }}</h2>
      <p>
        {{
          register()
            ? "Create an account to make your next move."
            : "Sign in to check out and find your orders."
        }}
      </p>
      @if (error()) {
        <p class="alert" role="alert">{{ error() }}</p>
      }
      <form #form="ngForm" (ngSubmit)="form.valid && submit()">
        <label
          >Email address<input
            type="email"
            name="email"
            [(ngModel)]="email"
            required
            email
            maxlength="254"
            autocomplete="email"
            placeholder="you@example.com" /></label
        ><label
          >Password<input
            type="password"
            name="password"
            [(ngModel)]="password"
            required
            minlength="8"
            maxlength="72"
            [autocomplete]="register() ? 'new-password' : 'current-password'"
            placeholder="At least 8 characters"
        /></label>
        <p class="fine-print">Use 8–72 characters for your password.</p>
        <button
          type="submit"
          class="button dark full"
          [disabled]="busy() || !form.valid"
        >
          {{
            busy()
              ? "One moment…"
              : register()
                ? "Create account →"
                : "Sign in →"
          }}
        </button>
      </form>
      <p class="auth-switch">
        {{ register() ? "Already part of the street?" : "New around here?" }}
        <a
          [routerLink]="register() ? '/login' : '/register'"
          [queryParams]="{ returnUrl: returnUrl }"
          >{{ register() ? "Sign in" : "Create an account" }}</a
        >
      </p>
      <a routerLink="/" class="back-link">← Back to exploring</a>
    </section>
  </div>`,
})
export class Auth {
  auth = inject(AuthService);
  route = inject(ActivatedRoute);
  router = inject(Router);
  register = signal(false);
  error = signal("");
  busy = signal(false);
  email = "";
  password = "";
  returnUrl = "/";
  constructor() {
    this.route.url.subscribe(() => {
      this.register.set(this.route.snapshot.routeConfig?.path === "register");
      this.error.set("");
      this.password = "";
    });
    const target = this.route.snapshot.queryParamMap.get("returnUrl");
    this.returnUrl =
      target?.startsWith("/") && !target.startsWith("//") ? target : "/";
  }
  async submit() {
    this.busy.set(true);
    this.error.set("");
    try {
      await this.auth.login(this.email.trim(), this.password, this.register());
      await this.router.navigateByUrl(this.returnUrl);
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
