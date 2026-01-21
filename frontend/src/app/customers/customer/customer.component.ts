import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CustomerService } from '../../services/customer.service';
import {Router, RouterModule} from '@angular/router';

@Component({
  selector: 'app-customer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './customer.component.html'
})
export class CustomerComponent implements OnInit {

  customers: any[] = [];
  filteredCustomers: any[] = [];
  paginatedCustomers: any[] = [];

name = '';
email = '';
phone = '';
address = '';
city = '';
state = '';
gst_number = '';
customer_type = '';
status = 'active';
searchCustomerId = '';
searchCustomerName = '';

  searchTerm = '';
  selectedCity = '';
  cities: string[] = [];

  currentPage = 1;
  itemsPerPage = 5;
  totalPages = 0;

showDeleteDialog = false;
selectedCustomer: any = null;

  constructor(
    private customerService: CustomerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.customerService.getCustomers().subscribe((data: any[]) => {
      this.customers = data;
      this.cities = [...new Set(data.map(c => c.city).filter(Boolean))];
      this.applyFilters();
    });
  }

applyFilters(): void {
  const idTerm = this.searchCustomerId.trim();
  const nameTerm = this.searchCustomerName.trim().toLowerCase();

  this.filteredCustomers = this.customers.filter(c => {

    // 🔢 Filter by Customer ID
    if (idTerm) {
      if (!String(c.cust_id).includes(idTerm)) {
        return false;
      }
    }

    // 👤 Filter by Customer Name
    if (nameTerm) {
      if (!c.name.toLowerCase().includes(nameTerm)) {
        return false;
      }
    }

    // 🌆 City filter
    if (this.selectedCity && c.city !== this.selectedCity) {
      return false;
    }

    return true;
  });

  this.currentPage = 1;
  this.updatePagination();
}




  updatePagination(): void {
    this.totalPages = Math.ceil(
      this.filteredCustomers.length / this.itemsPerPage
    );

    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;

    this.paginatedCustomers = this.filteredCustomers.slice(start, end);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

addCustomer(): void {
  const customer = {
    name: this.name,
    email: this.email,
    phone: this.phone,
    address: this.address,
    city: this.city,
    state: this.state,
    gst_number: this.gst_number,
    customer_type: this.customer_type,
    status: this.status
  };

  this.customerService.addCustomer(customer).subscribe(() => {
    this.loadCustomers();
    this.name = '';
    this.email = '';
    this.phone = '';
    this.address = '';
    this.city = '';
    this.state = '';
    this.gst_number = '';
    this.customer_type = '';
    this.status = 'active';
  });
}


viewCustomer(custId: number): void {
  console.log('Navigating to view:', custId);
  this.router.navigate(['/customers/view', custId]);
}

editCustomer(custId: number): void {
  console.log('Navigating to edit:', custId);
  this.router.navigate(['/customers/edit', custId]);
}
openDeleteDialog(customer: any): void {
  this.selectedCustomer = customer;
  this.showDeleteDialog = true;
}

closeDeleteDialog(): void {
  this.showDeleteDialog = false;
  this.selectedCustomer = null;
}

confirmDelete(): void {
  if (!this.selectedCustomer) return;

  this.customerService
    .deleteCustomer(this.selectedCustomer.cust_id)
    .subscribe(() => {
      this.closeDeleteDialog();
      this.loadCustomers(); // refresh list
    });
}


goToAddCustomer() {
  this.router.navigate(['/customers/add']);
} 
}
