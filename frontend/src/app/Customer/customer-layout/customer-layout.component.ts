import {
  Component,
  OnInit,
  ElementRef,
  HostListener,
  ViewChild
} from '@angular/core';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterModule
} from '@angular/router';
import { Location, CommonModule } from '@angular/common';
import { filter } from 'rxjs';
import { CustomerService } from '../../services/customer.service';

@Component({
  selector: 'app-customer-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './customer-layout.component.html',
  styleUrls: ['./customer-layout.component.css']
})
export class CustomerLayoutComponent implements OnInit {

  showBackButton = false;
  showLogoutDialog = false;
  showUserMenu = false;

  customerName = '';
  customerId!: number;

  @ViewChild('userBtn') userBtn!: ElementRef;
  @ViewChild('userMenu') userMenu!: ElementRef;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private location: Location,
    private customerService: CustomerService
  ) {}

  ngOnInit(): void {
    const email = localStorage.getItem('email');

    if (email) {
      this.customerService.getCustomerProfile(email)
        .subscribe(profile => {
          this.customerName = profile.name;
          this.customerId = profile.cust_id;
        });
    }

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        const parentPath = this.route.snapshot.routeConfig?.path;
        const childPath =
          this.route.firstChild?.snapshot.routeConfig?.path;

        this.showBackButton = !(
          parentPath === 'customer' && childPath === 'dashboard'
        );
      });
  }


  goBack(): void {
    this.location.back();
  }


  toggleUserMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.showUserMenu = !this.showUserMenu;
  }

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
