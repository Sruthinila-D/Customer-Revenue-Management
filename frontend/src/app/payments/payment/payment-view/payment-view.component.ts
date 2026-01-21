import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { PaymentService } from '../../../services/payment.service';
import { Router } from '@angular/router';


@Component({
  standalone: true,
  imports: [CommonModule, RouterModule],
template: `
<div class="container mt-4">
  <div class="row justify-content-center">
    <div class="col-md-8">

      <div class="card shadow-sm">
        <div class="card-body">

          <h5 class="mb-4 text-center">Payment Details</h5>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Payment ID</div>
            <div class="col-8">{{ payment?.id }}</div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Invoice ID</div>
            <div class="col-8">{{ payment?.invoice_id }}</div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Amount</div>
            <div class="col-8">₹{{ payment?.amount }}</div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Payment Date</div>
            <div class="col-8">
              {{ payment?.payment_date | date:'dd MMM yyyy' }}
            </div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Payment Method</div>
            <div class="col-8">
              {{ payment?.payment_method || '—' }}
            </div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Reference No</div>
            <div class="col-8">
              {{ payment?.reference_no || '—' }}
            </div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Remarks</div>
            <div class="col-8">
              {{ payment?.remarks || '—' }}
            </div>
          </div>

          <hr class="my-3">

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Created At</div>
            <div class="col-8">
              {{ payment?.created_at | date:'dd MMM yyyy, hh:mm a' }}
            </div>
          </div>

          <div class="row mb-3">
            <div class="col-4 small fw-semibold text-muted">Updated At</div>
            <div class="col-8">
              {{ payment?.updated_at | date:'dd MMM yyyy, hh:mm a' }}
            </div>
          </div>

          <div class="row mb-4">
            <div class="col-4 small fw-semibold text-muted">Status</div>
            <div class="col-8">
              <span
                class="badge"
                [ngClass]="{
                  'bg-success': payment?.status?.toLowerCase() === 'paid',
                  'bg-warning text-dark': payment?.status?.toLowerCase() === 'pending',
                  'bg-danger': payment?.status?.toLowerCase() === 'failed'
                }"
              >
                {{ payment?.status | titlecase }}
              </span>
            </div>
          </div>

          <!-- Actions -->
          <div class="d-flex justify-content-between">
            <button
              *ngIf="payment?.status?.toLowerCase() === 'pending'"
              class="btn btn-sm btn-success"
              (click)="markPaid()"
            >
              ✔ Mark as Paid
            </button>

            <button
              class="btn btn-sm btn-outline-secondary ms-auto"
              routerLink="/payments"
            >
              ← Back
            </button>
          </div>

        </div>
      </div>

    </div>
  </div>
</div>
`

})
export class PaymentViewComponent implements OnInit {

  payment: any;

  constructor(
    private route: ActivatedRoute,
    private paymentService: PaymentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadPayment();
  }

  loadPayment() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.paymentService.getPaymentById(id).subscribe(data => {
      this.payment = data;
    });
  }

  markPaid() {
    this.paymentService.markAsPaid(this.payment.id).subscribe(() => {
      this.loadPayment(); 
    });
  }
}
