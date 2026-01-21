import {
  Component,
  ElementRef,
  HostListener,
  ViewChild
} from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';
import { CommonModule } from '@angular/common';
import { Location } from '@angular/common';
import { filter } from 'rxjs';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']
})
export class LayoutComponent {

  showBackButton = true;
  showLogoutDialog = false;
  showUserMenu = false;

  userName = '';
  adminCustomerId: number | null = null;

  // 🔹 references for outside click detection
  @ViewChild('userBtn') userBtn!: ElementRef;
  @ViewChild('userMenu') userMenu!: ElementRef;

  constructor(
    private router: Router,
    private location: Location
  ) {
    // read existing localStorage values (NO login changes)
    this.userName = localStorage.getItem('email') || 'Admin';
    this.adminCustomerId = Number(localStorage.getItem('customer_id'));

    // control back button visibility
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.showBackButton = event.urlAfterRedirects !== '/dashboard';
      });
  }

  /* ---------------- Navigation ---------------- */

  goBack(): void {
    this.location.back();
  }

  /* ---------------- User Menu ---------------- */

  toggleUserMenu(event: MouseEvent): void {
    event.stopPropagation(); // prevent immediate close
    this.showUserMenu = !this.showUserMenu;
  }

  // ✅ CLOSE when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (
      this.showUserMenu &&
      !this.userBtn.nativeElement.contains(event.target) &&
      !this.userMenu?.nativeElement.contains(event.target)
    ) {
      this.showUserMenu = false;
    }
  }

  /* ---------------- Logout ---------------- */

  openLogoutDialog(): void {
    this.showUserMenu = false;
    this.showLogoutDialog = true;
  }

  closeLogoutDialog(): void {
    this.showLogoutDialog = false;
  }

  confirmLogout(): void {
    this.showLogoutDialog = false;
    localStorage.clear();
    this.router.navigate(['/login']);
  }
}
