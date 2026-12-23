import { inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { firstValueFrom } from "rxjs";
import { User } from "./models";
@Injectable({ providedIn: "root" })
export class AuthService {
  private http = inject(HttpClient);
  user = signal<User | null>(null);
  async initialize() {
    try {
      await this.csrf();
      this.user.set(await firstValueFrom(this.http.get<User>("/api/auth/me")));
    } catch {
      this.user.set(null);
    }
  }
  csrf() {
    return firstValueFrom(this.http.get("/api/auth/csrf"));
  }
  async login(email: string, password: string, register = false) {
    await this.csrf();
    if (register)
      await firstValueFrom(
        this.http.post("/api/auth/register", { email, password }),
      );
    this.user.set(
      await firstValueFrom(
        this.http.post<User>("/api/auth/login", { email, password }),
      ),
    );
  }
  async logout() {
    await this.csrf();
    await firstValueFrom(this.http.post("/api/auth/logout", {}));
    this.user.set(null);
    await this.csrf();
  }
}
