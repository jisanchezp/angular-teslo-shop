import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@auth/services/auth-service';

@Component({
  selector: 'store-front-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
})
export class NavbarComponent {
  authService = inject(AuthService);

  authStatus = this.authService.authStatus;
  user = this.authService.user;
  isAdmin = this.authService.isAdmin;
 }
