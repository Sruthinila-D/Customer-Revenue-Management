import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { InvoiceService } from '../../../services/invoice.service';
import { CustomerService } from '../../../services/customer.service';
@Component({
  standalone: true,
  imports: [CommonModule, RouterModule],
template: `
<div class="container mt-4">
  <div class="row justify-content-center">
    <div class="col-md-8">
      <div class="d-flex justify-content-between mb-3">



</div>

      <div class="card shadow-sm">
        <div class="card-body">

          <h5 class="mb-4 text-center">Invoice Details</h5>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Invoice ID</div>
            <div class="col-8">{{ invoice?.invoice_id }}</div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Invoice No</div>
            <div class="col-8">{{ invoice?.invoice_number }}</div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Customer ID</div>
            <div class="col-8">{{ invoice?.cust_id }}</div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Customer Name</div>
            <div class="col-8">{{ invoice?.customer_name }}</div>
          </div>

          <div class="row mb-2">
  <div class="col-4 small fw-semibold text-muted">Billing Reason</div>
  <div class="col-8">
    {{ invoice?.billing_reason || '—' }}
  </div>
</div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Invoice Date</div>
            <div class="col-8">
              {{ invoice?.invoice_date | date:'dd-MMM-yyyy' }}
            </div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Due Date</div>
            <div class="col-8">
              {{ invoice?.due_date | date:'dd-MMM-yyyy' }}
            </div>
          </div>

          <hr class="my-3">

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Base Amount</div>
            <div class="col-8">₹{{ invoice?.subtotal }}</div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Tax</div>
            <div class="col-8">₹{{ invoice?.tax_amount }}</div>
          </div>

          <div class="row mb-2">
            <div class="col-4 small fw-semibold text-muted">Discount</div>
            <div class="col-8">₹{{ invoice?.discount }}</div>
          </div>

          <div class="row mb-2 fw-semibold">
            <div class="col-4 text-muted">Total</div>
            <div class="col-8">₹{{ invoice?.total_amount }}</div>
          </div>

          

          <div class="row mb-3">
            <div class="col-4 small fw-semibold text-muted">Payment Method</div>
            <div class="col-8">
              {{ invoice?.payment_method || '—' }}
            </div>
          </div>

          <div class="row mb-4">
            <div class="col-4 small fw-semibold text-muted">Status</div>
            <div class="col-8">
              <span
                class="badge"
                [ngClass]="{
                  'bg-success': invoice?.status?.toLowerCase() === 'paid',
                  'bg-warning text-dark': invoice?.status?.toLowerCase() === 'pending',
                  'bg-danger': invoice?.status?.toLowerCase() === 'overdue'
                }"
              >
                {{ invoice?.status | titlecase }}
              </span>
            </div>
          </div>

          <!-- Actions -->
          <div class="d-flex justify-content-between">
            <button
              *ngIf="invoice?.status?.toLowerCase() === 'pending'"
              class="btn btn-sm btn-success"
              (click)="markPaid()"
            >
              ✔ Mark as Paid
            </button>


          </div>

        </div>
      </div>

    </div>
  </div>
</div>
`

})
export class InvoiceViewComponent implements OnInit {

  invoice: any;

  constructor(
    private route: ActivatedRoute,
    private invoiceService: InvoiceService,
    private customerService: CustomerService
  ) {}

  ngOnInit(): void {
    this.loadInvoice();
  }

  loadInvoice() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.invoiceService.getInvoiceById(id).subscribe(data => {
      this.invoice = data;
    if (this.invoice?.cust_id) {
      this.customerService.getCustomers().subscribe(customers => {
        const customer = customers.find(
          c => c.cust_id === this.invoice.cust_id
        );
        this.invoice.customer_name = customer?.name || '—';
      });
    }
  });
}

  markPaid() {
    this.invoiceService.markAsPaid(this.invoice.id).subscribe(() => {
      this.loadInvoice(); // refresh data
    });
  }
}
