import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer.service';

@Component({
  selector: 'app-customer-view',
  standalone: true,
  imports: [CommonModule, RouterModule],
template: `
<div class="container mt-4">
  <div class="row justify-content-center">
    <div class="col-md-8">

      <div class="card shadow-sm p-4">
        <h2 class="mb-4 text-center">Customer Details</h2>
        <!-- Customer ID -->
<div class="row mb-3">
  <div class="col-4 fw-semibold">Customer ID</div>
  <div class="col-8">
    <span class="badge bg-primary">
      {{ customer?.cust_id }}
    </span>
  </div>
</div>

        <!-- Name -->
        <div class="row mb-3">
          <div class="col-4 fw-semibold" ps-4>Name</div>
          <div class="col-8" >{{ customer?.name }}</div>
        </div>

        <!-- Email -->
        <div class="row mb-3">
          <div class="col-4 fw-semibold">Email</div>
          <div class="col-8">{{ customer?.email }}</div>
        </div>

        <!-- Phone -->
        <div class="row mb-3">
          <div class="col-4 fw-semibold">Phone</div>
          <div class="col-8">{{ customer?.phone }}</div>
        </div>

        <!-- Address -->
        <div class="row mb-3">
          <div class="col-4 fw-semibold">Address</div>
          <div class="col-8">{{ customer?.address }}</div>
        </div>

        <!-- City -->
        <div class="row mb-3">
          <div class="col-4 fw-semibold">City</div>
          <div class="col-8">{{ customer?.city }}</div>
        </div>

        <!-- State -->
        <div class="row mb-3">
          <div class="col-4 fw-semibold">State</div>
          <div class="col-8">{{ customer?.state }}</div>
        </div>

        <hr />

        <!-- GST -->
        <div class="row mb-3">
          <div class="col-4 fw-semibold">GST Number</div>
          <div class="col-8">
            {{ customer?.gst_number || '—' }}
          </div>
        </div>

        <!-- Customer Type -->
        <div class="row mb-3">
          <div class="col-4 fw-semibold">Customer Type</div>
          <div class="col-8">{{ customer?.customer_type }}</div>
        </div>

        <!-- Status -->
        <div class="row mb-3">
          <div class="col-4 fw-semibold">Status</div>
          <div class="col-8">
            <span
              class="badge"
              [ngClass]="{
                'bg-success': customer?.status === 'active',
                'bg-secondary': customer?.status !== 'active'
              }"
            >
              {{ customer?.status }}
            </span>
          </div>
        </div>

      </div>

    </div>
  </div>
</div>
`

})
export class CustomerViewComponent implements OnInit {

  customer: any;

  constructor(
    private route: ActivatedRoute,
    private customerService: CustomerService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.customerService.getCustomerById(id).subscribe(data => {
      this.customer = data;
    });
  }
}
