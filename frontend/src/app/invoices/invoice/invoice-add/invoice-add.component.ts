import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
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
        <h2 class="mb-4 text-center">Create Invoice</h2>

        <form novalidate>

          <!-- Invoice ID -->
          <div class="mb-3">
            <label class="form-label">Invoice ID</label>
            <input type="text" class="form-control" [value]="nextInvoiceId" readonly />
          </div>

          <!-- Customer -->
<div class="mb-3">
  <label class="form-label">
    <span style="color:red;font-weight:bold">*</span> Customer ID
  </label>

  <div class="row g-2">
    <!-- Customer ID Dropdown -->
    <div class="col-md-6">
      <select
        class="form-select"
        [(ngModel)]="customer_id"
        name="customer_id"
        (change)="onCustomerChange()"
        (blur)="validateCustomer()"
      >
        <option value="">Select Customer</option>
        <option *ngFor="let c of customers" [value]="c.cust_id">
          {{ c.cust_id }}
        </option>
      </select>
    </div>

    <!-- Customer Name (Auto filled) -->
    <div class="col-md-6">
      <input
        type="text"
        class="form-control"
        placeholder="Customer Name"
        [value]="selectedCustomerName"
        readonly
      />
    </div>
  </div>

  <div class="text-danger small" *ngIf="customerRequired">
    Customer is required
  </div>
</div>
<!-- Billing Reason -->
<div class="mb-3">
  <label class="form-label">
    <span style="color:red;font-weight:bold">*</span> Billing Reason
  </label>

  <select
    class="form-select"
    [(ngModel)]="billing_reason"
    name="billing_reason"
    (blur)="validateBillingReason()"
  >
    <option value="">Select Reason</option>
    <option value="Digital Transformation Services">
      Digital Transformation Services
    </option>
    <option value="Web Application Development">
      Web Application Development
    </option>
    <option value="Mobile Application Development">
      Mobile Application Development
    </option>
    <option value="Cloud Migration Services">
      Cloud Migration Services
    </option>
    <option value="Cybersecurity & Compliance Services">
      Cybersecurity & Compliance Services
    </option>
  </select>

  <div class="text-danger small" *ngIf="billingReasonRequired">
    Billing reason is required
  </div>
</div>
<!-- Due Date -->
<div class="mb-3">
  <label class="form-label">
    <span style="color:red;font-weight:bold">*</span> Due Date
  </label>

  <input
    type="date"
    class="form-control"
    [(ngModel)]="due_date"
    name="due_date"
    (blur)="validateDueDate()"
    [min]="today"
  />

  <div class="text-danger small" *ngIf="dueDateRequired">
    Due date is required
  </div>
</div>




          <!-- Subtotal -->
          <div class="mb-3">
            <label class="form-label">
              <span style="color:red;font-weight:bold">*</span> Base Amount
            </label>
              <div class="input-group">
    <span class="input-group-text">₹</span>
    <input
      type="number"
      class="form-control"
      [(ngModel)]="subtotal"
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
      [(ngModel)]="tax_amount"
      name="tax_amount"
      min="0"
      (input)="validateTax()"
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
      [(ngModel)]="discount"
      name="discount"
      min="0"
      (input)="validateDiscount()"
    />
  </div>
            <div class="text-danger small" *ngIf="discountInvalid">
              Discount must be less than total amount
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
      [value]="total_amount"
      readonly
    />
  </div>
</div>


          <!-- Payment Method -->
          <div class="mb-3">
            <label class="form-label">Payment Method</label>
            <select
              class="form-select"
              [(ngModel)]="payment_method"
              name="payment_method"
              (blur)="validatePayment()"
            >
              <option value="">Select Method</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Card">Card</option>
            </select>

            <div class="text-danger small" *ngIf="paymentHasSpace">
              Payment method cannot contain spaces
            </div>
          </div>

          <!-- Status -->
          <div class="mb-4">
            <label class="form-label">Status</label>
            <select class="form-select" [(ngModel)]="status" name="status">
              <option value="Pending">Pending</option>
              <option value="Paid">Paid</option>
            </select>
          </div>

          <!-- Actions -->
          <div class="d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-secondary" routerLink="/invoices">
              Cancel
            </button>

            <button
              type="button"
              class="btn btn-primary"
              (click)="save()"
              [disabled]="isSaveDisabled()"
            >
              Save Invoice
            </button>
          </div>

        </form>

      </div>

    </div>
  </div>
</div>
<!-- Success Popup -->
<div class="success-overlay" *ngIf="showSuccessPopup">
  <div class="success-popup">
    <i class="fa-solid fa-circle-check"></i>
    <p>{{ successMessage }}</p>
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
      .success-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1050;
}

.success-popup {
  background: #ffffff;
  padding: 25px 40px;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  animation: fadeInOut 4s ease-in-out;
}

.success-popup i {
  font-size: 42px;
  color: #0d6efd;
  margin-bottom: 10px;
}

.success-popup p {
  font-size: 18px;
  font-weight: 500;
  margin: 0;
}

@keyframes fadeInOut {
  0% {
    opacity: 0;
    transform: scale(0.9);
  }
  10% {
    opacity: 1;
    transform: scale(1);
  }
  90% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: scale(0.95);
  }
}

  `]
})
export class InvoiceAddComponent implements OnInit {

  customers: any[] = [];
  customer_id: number | null = null;
  nextInvoiceId = '';
  due_date = '';
  dueDateRequired = false;

  customerRequired = false;

  subtotal: number | null = null;
  tax_amount = 0;
  discount = 0;
  total_amount = 0;

  subtotalRequired = false;
  subtotalInvalid = false;
  taxInvalid = false;
  discountInvalid = false;
  selectedCustomerName = '';
billing_reason = '';
billingReasonRequired = false;

  payment_method = '';
  paymentHasSpace = false;
  showSuccessPopup = false;
successMessage = 'Invoice created successfully!';
today = new Date().toISOString().split('T')[0];


  status = 'Pending';

  constructor(
    private invoiceService: InvoiceService,
    private customerService: CustomerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.customerService.getCustomers().subscribe(data => this.customers = data);
    this.invoiceService.getNextInvoiceId().subscribe(res => this.nextInvoiceId = res.next_invoice_id);
  }

  onCustomerChange() {
  this.customerRequired = false;

  const selectedCustomer = this.customers.find(
    c => c.cust_id === Number(this.customer_id)
  );

  this.selectedCustomerName = selectedCustomer?.name || '';
}


  validateCustomer() {
    this.customerRequired = !this.customer_id;
  }
  validateDueDate() {
  this.dueDateRequired = !this.due_date;
}


  onSubtotalInput() {
    this.subtotalRequired = false;
    this.subtotalInvalid = false;
    this.validateTax();
    this.validateDiscount();
  }

  validateSubtotal() {
    if (!this.subtotal || this.subtotal <= 0) {
      this.subtotalInvalid = true;
      return;
    }
    this.calculateTotal();
  }

  calculateTotal() {
    this.total_amount =
      Number(this.subtotal || 0) +
      Number(this.tax_amount || 0) -
      Number(this.discount || 0);
  }

  validateTax() {
    this.calculateTotal();
    this.taxInvalid = this.tax_amount >= Number(this.subtotal || 0);
  }

  validateDiscount() {
    this.calculateTotal();
    this.discountInvalid = this.discount >= this.total_amount;
  }

  validatePayment() {
    this.payment_method = this.payment_method?.trim();
    this.paymentHasSpace = /\s/.test(this.payment_method);
  }

  validateBillingReason() {
  this.billingReasonRequired = !this.billing_reason;
}


  isSaveDisabled(): boolean {
    return (
      !this.customer_id ||
      !this.billing_reason ||
      !this.due_date ||
      this.subtotalInvalid ||
      this.taxInvalid ||
      this.discountInvalid ||
      this.paymentHasSpace
    );
  }

  save(): void {
    this.validateCustomer();
    this.validateSubtotal();
    this.validateTax();
    this.validateDiscount();
    this.validatePayment();
    this.validateBillingReason();


    if (this.isSaveDisabled()) return;

    this.invoiceService.createInvoice({
      customer_id: Number(this.customer_id),
      billing_reason: this.billing_reason,
      due_date: this.due_date,
      subtotal: Number(this.subtotal),
      tax_amount: Number(this.tax_amount),
      discount: Number(this.discount),
      total_amount: Number(this.total_amount),
      payment_method: this.payment_method,
      status: this.status
    }).subscribe({
    next: () => {
      this.showSuccessPopup = true;

      // Auto close + redirect after 4 seconds
      setTimeout(() => {
        this.showSuccessPopup = false;
        this.router.navigate(['/invoices']);
      }, 4000);
    },
    error: () => {
      alert('Failed to create invoice');
    }
  });
}
}
