import { HttpClient, HttpHeaders } from '@angular/common/http';
import { computed, inject, Injectable, Signal, signal } from '@angular/core';
import { map, tap, Observable, catchError, of } from 'rxjs';
import { environment } from 'src/environments/environment';

import { User } from '@auth/interfaces/user';
import { AuthResponse } from '@auth/interfaces/auth-response';
import { rxResource } from '@angular/core/rxjs-interop';

type AuthStatus = 'checking' | "authenticated" | "not-authenticated"

const baseUrl = environment.api.baseUrl;
const loginPath = environment.api.login;
const registerPath = environment.api.register;
const checkStatusPath = environment.api.checkStatus;

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private _authStatus = signal('checking');
  private _user = signal<User | null>(null);
  private _token = signal<string | null>(localStorage.getItem('token'));

  http = inject(HttpClient);
  checkStatusResource = rxResource({
    stream: () => this.checkStatus()
  })

  authStatus: Signal<AuthStatus> = computed(() => {
    if (this._authStatus() === 'checking') return 'checking';

    if (this._user()) {
      return 'authenticated';
    }

    return 'not-authenticated';
  });

  user = computed(() => this._user());
  token = computed(() => this._token());
  isAdmin = computed(() => this.user()?.roles.includes('admin'));

  login(email: string, password: string): Observable<boolean> {
    return this.http.post<AuthResponse>(`${baseUrl}${loginPath}`, {email, password})
      .pipe(
      map(resp => this.handleLoginSuccess(resp) ),
      catchError((err) => this.handleLoginFailure(err) )
      );
  }

  register(fullName: string, email: string, password: string): Observable<boolean>{
    return this.http.post<AuthResponse>(`${baseUrl}${registerPath}`, {fullName, email, password})
      .pipe(
      map(resp => this.handleLoginSuccess(resp) ),
      catchError((err) => this.handleLoginFailure(err) )
      );
  }

  checkStatus(): Observable<boolean>{
    const token = localStorage.getItem('token');

    if (!token)  return this.handleLoginFailure(null);

    return this.http.get<AuthResponse>(`${baseUrl}${checkStatusPath}`)
    .pipe(
      map(resp => this.handleLoginSuccess(resp) ),
      catchError((err) => this.handleLoginFailure(err) )
    );
  }

  logout() {
    this._authStatus.set('not-authenticated');
    this._token.set(null);
    this._user.set(null);

    localStorage.removeItem('token');
  }

  private handleLoginSuccess({ token, user }: AuthResponse): boolean{
    this._user.set(user);
    this._authStatus.set('authenticated');
    this._token.set(token);

    localStorage.setItem('token', this._token()!)

    return true;
  }

  private handleLoginFailure(err: any): Observable<boolean> {
    this.logout();
    return of(false);
  }
}
