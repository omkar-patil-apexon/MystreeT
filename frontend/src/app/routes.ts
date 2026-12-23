import { Component, inject } from "@angular/core";
import { CanActivateFn, Router, RouterLink, Routes } from "@angular/router";
import { AuthService } from "./auth.service";
const signedIn: CanActivateFn = (_, state) =>
  inject(AuthService).user()
    ? true
    : inject(Router).createUrlTree(["/login"], {
        queryParams: { returnUrl: state.url },
      });
const admin: CanActivateFn = (_, state) => {
  const user = inject(AuthService).user();
  const router = inject(Router);
  return user?.isAdmin
    ? true
    : router.createUrlTree(user ? ["/forbidden"] : ["/login"], {
        queryParams: user ? {} : { returnUrl: state.url },
      });
};
@Component({
  imports: [RouterLink],
  template: `<div class="container page empty-state">
    <p class="eyebrow">A DIFFERENT DIRECTION</p>
    <h1>
      {{ forbidden ? "This space is for admins." : "This street ends here." }}
    </h1>
    <p>
      {{
        forbidden
          ? "Your account does not have access to product management."
          : "We couldn’t find that page. Your next pair is back at the collection."
      }}
    </p>
    <a routerLink="/" class="button dark">Back to the collection</a>
  </div>`,
})
class NotFound {
  forbidden = inject(Router).url.startsWith("/forbidden");
}
export const routes: Routes = [
  {
    path: "",
    title: "MyStreeT — Find your everyday",
    loadComponent: () => import("./catalog").then((m) => m.Catalog),
  },
  {
    path: "products/:id",
    title: "Your next pair — MyStreeT",
    loadComponent: () => import("./detail").then((m) => m.Detail),
  },
  {
    path: "cart",
    title: "Your bag — MyStreeT",
    loadComponent: () => import("./cart").then((m) => m.Cart),
  },
  {
    path: "login",
    title: "Sign in — MyStreeT",
    loadComponent: () => import("./auth").then((m) => m.Auth),
  },
  {
    path: "register",
    title: "Create account — MyStreeT",
    loadComponent: () => import("./auth").then((m) => m.Auth),
  },
  {
    path: "checkout",
    title: "Checkout — MyStreeT",
    canActivate: [signedIn],
    loadComponent: () => import("./checkout").then((m) => m.Checkout),
  },
  {
    path: "orders",
    title: "My orders — MyStreeT",
    canActivate: [signedIn],
    loadComponent: () => import("./orders").then((m) => m.Orders),
  },
  {
    path: "orders/:id",
    title: "Order details — MyStreeT",
    canActivate: [signedIn],
    loadComponent: () => import("./orders").then((m) => m.Orders),
  },
  {
    path: "admin/products",
    title: "Manage products — MyStreeT",
    canActivate: [admin],
    loadComponent: () => import("./admin").then((m) => m.Admin),
  },
  {
    path: "forbidden",
    title: "Access restricted — MyStreeT",
    component: NotFound,
  },
  { path: "**", title: "Page not found — MyStreeT", component: NotFound },
];
