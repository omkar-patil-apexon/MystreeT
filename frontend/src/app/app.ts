import { Component, inject, signal } from "@angular/core";
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  NavigationEnd,
} from "@angular/router";
import { AuthService } from "./auth.service";
import { CartService } from "./cart.service";
import { errorMessage } from "./api.service";
@Component({
  selector: "app-root",
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="announcement">
      Good shoes. Everyday stories. <span>Find your next pair.</span>
    </div>
    <header class="site-header">
      <div class="nav-wrap">
        <a routerLink="/" class="wordmark" aria-label="MyStreeT home"
          >MyStreeT<span>®</span></a
        >
        <nav aria-label="Main navigation">
          <a
            routerLink="/"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            >Explore</a
          >
          @if (auth.user()) {
            <a routerLink="/orders" routerLinkActive="active">My orders</a>
          }
          @if (auth.user()?.isAdmin) {
            <a routerLink="/admin/products" routerLinkActive="active"
              >Manage products</a
            >
          }
        </nav>
        <div class="nav-actions">
          @if (auth.user()) {
            <button
              class="text-button signout"
              (click)="logout()"
              [disabled]="busy()"
              [title]="auth.user()?.email || ''"
            >
              Sign out
            </button>
          } @else {
            <a routerLink="/login" class="signin">Sign in</a>
          }
          <a routerLink="/cart" class="bag-link" aria-label="Shopping bag"
            ><svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 7h14l1 14H4L5 7Zm3 0V5a4 4 0 0 1 8 0v2" /></svg
            ><span>Bag</span><b>{{ cart.count() }}</b></a
          >
        </div>
      </div>
    </header>
    @if (error()) {
      <div class="container alert" role="alert">{{ error() }}</div>
    }
    @if (cart.storageWarning()) {
      <div class="container alert" role="alert">
        {{ cart.storageWarning() }}
      </div>
    }
    <main id="main" tabindex="-1"><router-outlet /></main>
    <footer class="site-footer container">
      <div>
        <a routerLink="/" class="wordmark">MyStreeT<span>®</span></a>
        <p>A little more you. Every step.</p>
      </div>
      <p>
        Built for the everyday.<br /><span
          >Demo store · Mock payments only</span
        >
      </p>
      <a routerLink="/">Back to the collection ↗</a>
    </footer>
  `,
})
export class App {
  auth = inject(AuthService);
  cart = inject(CartService);
  router = inject(Router);
  error = signal("");
  busy = signal(false);
  constructor() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.error.set("");
        window.scrollTo(0, 0);
      }
    });
  }
  async logout() {
    this.busy.set(true);
    try {
      await this.auth.logout();
      await this.router.navigateByUrl("/");
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
}
