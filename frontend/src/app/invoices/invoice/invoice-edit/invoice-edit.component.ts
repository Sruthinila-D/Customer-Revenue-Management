import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InvoiceService } from '../../../services/invoice.service';
import { CustomerService } from '../../../services/customer.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
<div class="container mt-4">
  <div class="row justify-content-center">
    <div class="col-md-7">

      <div class="card shadow-sm p-4">
        <h2 class="mb-4 text-center">Edit Invoice</h2>

        <form novalidate>

          <!-- Customer ID -->
          <div class="mb-3">
            <label class="form-label"><span style="color:red; font-weight:bold">*</span>
Customer ID</label>
            <input
              type="number"
              class="form-control"
              [(ngModel)]="invoice.cust_id"
              name="customer_id"
              readonly
            />
            </div>
            <div class="mb-3">
            <label class="form-label"><span style="color:red; font-weight:bold">*</span>
Customer Name</label>
            <input
    type="text"
    class="form-control"
    [value]="customerName"
    readonly
    placeholder="Customer Name"
  />
          </div>
          <!-- Billing Reason -->
<div class="mb-3">
  <label class="form-label">
    <span style="color:red; font-weight:bold">*</span> Billing Reason
  </label>

  <select
    class="form-select"
    [(ngModel)]="invoice.billing_reason"
    name="billing_reason"
    (blur)="validateBillingReason()"
  >
    <option value="">Select Reason</option>
    <option value="Digital Transformation Services">Digital Transformation Services</option>
    <option value="Web Application Development">Web Application Development</option>
    <option value="Mobile Application Development">Mobile Application Development</option>
    <option value="Cloud Migration Services">Cloud Migration Services</option>
    <option value="Cybersecurity & Compliance Services">Cybersecurity & Compliance Services</option>
  </select>

  <div class="text-danger small" *ngIf="billingReasonRequired">
    Billing reason is required
  </div>
</div>

          
          


          <!-- Subtotal -->
          <div class="mb-3">
            <label class="form-label"><span style="color:red; font-weight:bold">*</span>
Base Amount</label>

      <div class="input-group">
    <span class="input-group-text">₹</span>
    <input
      type="number"
      class="form-control"
      [(ngModel)]="invoice.subtotal"
      name="subtotal"
      (input)="onSubtotalInput()"
      (blur)="validateSubtotal()"
      min="0"
    />
  </div>

            <div class="text-danger small" *ngIf="subtotalRequired">
              Base Amount is required
            </div>
            <div class="text-danger small" *ngIf="subtotalInvalid">
              Base Amount must be greater than 0
            </div>
          </div>

          <!-- Tax -->
          <div class="mb-3">
            <label class="form-label">Tax Amount</label>
              <div class="input-group">
    <span class="input-group-text">₹</span>
    <input
      type="number"
      class="form-control"
      [(ngModel)]="invoice.tax_amount"
      name="tax_amount"
      (input)="validateTax()"
      min="0"
    />
  </div>

            <div class="text-danger small" *ngIf="taxInvalid">
              Tax amount must be less than subtotal
            </div>
          </div>

          <!-- Discount -->
          <div class="mb-3">
            <label class="form-label">Discount</label>
              <div class="input-group">
    <span class="input-group-text">₹</span>
    <input
      type="number"
      class="form-control"
      [(ngModel)]="invoice.discount"
      name="discount"
      (input)="validateDiscount()"
      min="0"
    />
  </div>

            <div class="text-danger small" *ngIf="discountInvalid">
              Discount must be less than subtotal
            </div>
          </div>

          <!-- Total -->
          <div class="mb-3">
            <label class="form-label">Total Amount</label>
              <div class="input-group">
    <span class="input-group-text">₹</span>
    <input
      type="number"
      class="form-control"
      [value]="invoice.total_amount"
      readonly
    />
  </div>
          </div>

          <!-- Payment Method -->
          <div class="mb-3">
            <label class="form-label">Payment Method</label>
            <select
              class="form-select"
              [(ngModel)]="invoice.payment_method"
              name="payment_method"
            >
              <option value="">Select Method</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Card">Card</option>
            </select>
          </div>

          <!-- Status -->
          <div class="mb-4">
            <label class="form-label">Status</label>
            <select
              class="form-select"
              [(ngModel)]="invoice.status"
              name="status"
            >
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
            </select>
          </div>

          <!-- Actions -->
          <div class="d-flex justify-content-end gap-2">
            <button class="btn btn-secondary" routerLink="/invoices" type="button">
              Cancel
            </button>

            <button
              class="btn btn-primary"
              type="button"
              (click)="updateInvoice()"
              [disabled]="isUpdateDisabled()"
            >
              Update Invoice
            </button>
          </div>

        </form>

      </div>

    </div>
  </div>
</div>
`,
  styles: [`
    input[readonly] {
      background-color: #e7f1ff;
      border-color: #b6d4fe;
      color: #084298;
      cursor: not-allowed;
    }
  `]
})
export class InvoiceEditComponent implements OnInit {

  invoice: any = {};
customerName = '';

  subtotalRequired = false;
  subtotalInvalid = false;
  taxInvalid = false;
  discountInvalid = false;
  billingReasonRequired = false;


  constructor(
    private route: ActivatedRoute,
    private invoiceService: InvoiceService,
    private router: Router,
    private customerService: CustomerService,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.invoiceService.getInvoiceById(id).subscribe(data => {
      this.invoice = data;
      this.calculateTotal();
        if (this.invoice?.cust_id) {
      this.customerService.getCustomers().subscribe(customers => {
        const customer = customers.find(
          c => c.cust_id === this.invoice.cust_id
        );
        this.customerName = customer?.name || '—';
      });
    }
  });
}

  /* ---------- SUBTOTAL ---------- */
  onSubtotalInput() {
    this.subtotalRequired = false;
    this.subtotalInvalid = false;
    this.validateTax();
    this.validateDiscount();
    this.calculateTotal();
  }

  validateSubtotal() {
    if (this.invoice.subtotal === null || this.invoice.subtotal === undefined) {
      this.subtotalRequired = true;
      return;
    }
    if (this.invoice.subtotal <= 0) {
      this.subtotalInvalid = true;
      return;
    }
  }

  /* ---------- TAX ---------- */
  validateTax() {
    this.taxInvalid =
      this.invoice.tax_amount >= this.invoice.subtotal && this.invoice.subtotal > 0;
    this.calculateTotal();
  }

  /* ---------- DISCOUNT ---------- */
  validateDiscount() {
    this.discountInvalid =
      this.invoice.discount >= this.invoice.subtotal && this.invoice.subtotal > 0;
    this.calculateTotal();
  }

  validateBillingReason() {
  this.billingReasonRequired = !this.invoice.billing_reason;
}


  /* ---------- TOTAL ---------- */
  calculateTotal(): void {
    this.invoice.total_amount =
      Number(this.invoice.subtotal || 0) +
      Number(this.invoice.tax_amount || 0) -
      Number(this.invoice.discount || 0);
  }

  /* ---------- SAVE ---------- */
  isUpdateDisabled(): boolean {
    return (
      !this.invoice.billing_reason ||
      this.subtotalRequired ||
      this.subtotalInvalid ||
      this.taxInvalid ||
      this.discountInvalid
    );
  }

  updateInvoice(): void {
  this.validateSubtotal();
  this.validateTax();
  this.validateDiscount();
  this.validateBillingReason();

  if (this.isUpdateDisabled()) return;

  this.invoiceService
    .updateInvoice(this.invoice.id, this.invoice)
    .subscribe(() => this.router.navigate(['/invoices']));
}

}
