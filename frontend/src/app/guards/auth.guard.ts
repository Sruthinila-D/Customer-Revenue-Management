import { Injectable } from '@angular/core';
import {
  CanActivate,
  CanActivateChild,
  Router
} from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanActivateChild {

  constructor(private router: Router) {}

  private isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  canActivate(): boolean {
    if (this.isLoggedIn()) return true;
    this.router.navigate(['/login']);
    return false;
  }

  canActivateChild(): boolean {
  const token = localStorage.getItem('token');
  console.log('AuthGuard token:', token);

  if (token) {
    return true;
  }

  console.log('AuthGuard redirecting to login');
  this.router.navigate(['/login']);
  return false;
}

}
