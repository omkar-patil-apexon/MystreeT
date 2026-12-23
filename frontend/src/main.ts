import { bootstrapApplication } from "@angular/platform-browser";
import { provideHttpClient } from "@angular/common/http";
import { inject, provideAppInitializer } from "@angular/core";
import { provideRouter } from "@angular/router";
import { App } from "./app/app";
import { routes } from "./app/routes";
import { AuthService } from "./app/auth.service";
bootstrapApplication(App, {
  providers: [
    provideHttpClient(),
    provideRouter(routes),
    provideAppInitializer(() => inject(AuthService).initialize()),
  ],
}).catch(console.error);
