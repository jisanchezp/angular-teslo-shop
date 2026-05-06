import { Routes } from "@angular/router";
import { AuthLayout } from "@auth/layout/auth-layout/auth-layout";
import { LoginPage } from "@auth/pages/login-page/login-page/login-page";
import { RegisterPage } from "@auth/pages/login-page/register-page/register-page";

export const authRoutes: Routes = [
  {
    path: '',
    component: AuthLayout,
    children: [
      {
        path: 'login',
        component: LoginPage,
        title: 'Login'
      },
      {
        path: 'register',
        component: RegisterPage,
        title: 'Register'
      },
      {
        path: '**',
        redirectTo: 'login'
      }
    ]
  }
]

export default authRoutes;
