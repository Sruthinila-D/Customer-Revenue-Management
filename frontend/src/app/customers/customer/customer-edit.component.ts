import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer.service';

@Component({
  selector: 'app-customer-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
<div class="container mt-4">
  <div class="row justify-content-center">
    <div class="col-md-8">
      <div class="card shadow-sm">
        <div class="card-body">

          <h5 class="mb-4 text-center">Edit Customer</h5>

          <form novalidate>

            <!-- Customer ID -->
            <div class="mb-2">
              <label class="form-label fw-semibold text-muted">Customer ID</label>
              <input class="form-control form-control-sm"
                     [value]="customer.cust_id"
                     readonly />
            </div>

            <!-- Name -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">Customer Name</label>
              <input class="form-control form-control-sm"
                     [(ngModel)]="customer.name"
                     name="name"
                     (input)="resetNameErrors()"
                     (blur)="validateName()"
                     placeholder="Name" />

              <div class="text-danger small" *ngIf="nameRequired">Name is required</div>
              <div class="text-danger small" *ngIf="nameHasSpace">No leading or trailing spaces</div>
              <div class="text-danger small" *ngIf="nameTooShort">Minimum 4 characters required</div>
              <div class="text-danger small" *ngIf="nameExists">Name already exists</div>
            </div>

            <!-- Email -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">Email</label>
              <input class="form-control form-control-sm"
                     [(ngModel)]="customer.email"
                     name="email"
                     (input)="resetEmailErrors()"
                     (blur)="validateEmail()"
                     placeholder="Email" />

              <div class="text-danger small" *ngIf="emailRequired">Email is required</div>
              <div class="text-danger small" *ngIf="emailHasSpace">Email cannot contain spaces</div>
              <div class="text-danger small" *ngIf="emailInvalidFormat">
                Email must end with &#64;gmail.com
              </div>
              <div class="text-danger small" *ngIf="emailExists">Email already exists</div>
            </div>

            <!-- Phone -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">Contact Number</label>
              <input class="form-control form-control-sm"
                     [(ngModel)]="customer.phone"
                     name="phone"
                     maxlength="10"
                     (input)="resetPhoneErrors()"
                     (blur)="validatePhone()"
                     placeholder="Phone" />

              <div class="text-danger small" *ngIf="phoneRequired">Phone number is required</div>
              <div class="text-danger small" *ngIf="phoneInvalidFormat">
                Phone must be exactly 10 digits (numbers only)
              </div>
              <div class="text-danger small" *ngIf="phoneExists">Phone already exists</div>
            </div>

            <!-- City -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">City</label>
              <select class="form-select form-select-sm"
                      [(ngModel)]="customer.city"
                      name="city"
                      (change)="onCityChange()">
                <option value="">Select City</option>
                <option *ngFor="let c of cities" [value]="c">{{ c }}</option>
              </select>
            </div>

            <!-- State -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">State</label>
              <input class="form-control form-control-sm"
                     [(ngModel)]="customer.state"
                     name="state"
                     readonly />
            </div>

            <!-- Address -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">Address</label>
              <textarea class="form-control form-control-sm"
                        rows="2"
                        [(ngModel)]="customer.address"
                        name="address"
                        (blur)="validateAddress()"
                        placeholder="Address"></textarea>

              <div class="text-danger small" *ngIf="addressRequired">Address is required</div>
              <div class="text-danger small" *ngIf="addressTooShort">
                Address must be at least 10 characters
              </div>
            </div>

            <!-- Country -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">Country</label>
              <input class="form-control form-control-sm"
                     [value]="country"
                     readonly />
            </div>

            <!-- Status -->
            <div class="mb-3">
            <label class="form-label fw-semibold text-muted">Status</label>
              <select class="form-select form-select-sm"
                      [(ngModel)]="customer.status"
                      name="status">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <!-- Buttons -->
            <div class="d-flex justify-content-end gap-2 mt-3">
              <button type="button"
                      class="btn btn-outline-secondary btn-sm"
                      (click)="cancel()">Cancel</button>

              <button type="button"
                      class="btn btn-primary btn-sm"
                      (click)="save()"
                      [disabled]="isSaveDisabled()">
                Save
              </button>
            </div>

          </form>

        </div>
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
}
`]
})
export class CustomerEditComponent implements OnInit {

  customer: any = {};

  /* ---------- Name ---------- */
  nameRequired = false;
  nameHasSpace = false;
  nameTooShort = false;
  nameExists = false;

  /* ---------- Email ---------- */
  emailRequired = false;
  emailHasSpace = false;
  emailInvalidFormat = false;
  emailExists = false;

  /* ---------- Phone ---------- */
  phoneRequired = false;
  phoneInvalidFormat = false;
  phoneExists = false;

  /* ---------- Address ---------- */
  addressRequired = false;
  addressTooShort = false;

  country = 'India';

  cityStateMap: any = {
    Chennai: 'Tamil Nadu',
    Coimbatore: 'Tamil Nadu',
    Madurai: 'Tamil Nadu',
    Bengaluru: 'Karnataka',
    Mysuru: 'Karnataka',
    Hyderabad: 'Telangana',
    Kochi: 'Kerala',
    Trivandrum: 'Kerala'
  };

  cities = Object.keys(this.cityStateMap);

  constructor(
    private route: ActivatedRoute,
    private customerService: CustomerService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const custId = Number(this.route.snapshot.paramMap.get('id'));
    this.customerService.getCustomerById(custId)
      .subscribe(data => this.customer = data);
  }

  /* ---------- RESET HELPERS ---------- */
  resetNameErrors() {
    this.nameRequired = false;
    this.nameHasSpace = false;
    this.nameTooShort = false;
    this.nameExists = false;
  }

  resetEmailErrors() {
    this.emailRequired = false;
    this.emailHasSpace = false;
    this.emailInvalidFormat = false;
    this.emailExists = false;
  }

  resetPhoneErrors() {
    this.phoneRequired = false;
    this.phoneInvalidFormat = false;
    this.phoneExists = false;
  }

  /* ---------- VALIDATIONS ---------- */
  validateName() {
    if (!this.customer.name) {
      this.nameRequired = true;
      return;
    }

    if (this.customer.name !== this.customer.name.trim()) {
      this.nameHasSpace = true;
      return;
    }

    this.customer.name = this.customer.name.trim();

    if (this.customer.name.length < 4) {
      this.nameTooShort = true;
      return;
    }

    this.checkDuplicates();
  }

  validateEmail() {
    if (!this.customer.email) {
      this.emailRequired = true;
      return;
    }

    if (/\s/.test(this.customer.email)) {
      this.emailHasSpace = true;
      return;
    }

    this.customer.email = this.customer.email.trim();

    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(this.customer.email)) {
      this.emailInvalidFormat = true;
      return;
    }

    this.checkDuplicates();
  }

  validatePhone() {
    if (!this.customer.phone) {
      this.phoneRequired = true;
      return;
    }

    this.customer.phone = this.customer.phone.trim();
    const phoneRegex = /^[0-9]{10}$/;

    if (!phoneRegex.test(this.customer.phone)) {
      this.phoneInvalidFormat = true;
      return;
    }

    this.checkDuplicates();
  }

  validateAddress() {
    if (!this.customer.address) {
      this.addressRequired = true;
      return;
    }

    this.customer.address = this.customer.address.trim();

    if (this.customer.address.length < 10) {
      this.addressTooShort = true;
    }
  }

  /* ---------- DUPLICATE CHECK ---------- */
  checkDuplicates() {
    this.customerService.checkCustomerExists({
      name: this.customer.name || null,
      email: this.customer.email || null,
      phone: this.customer.phone || null,
      excludeId: this.customer.cust_id
    }).subscribe(res => {
      this.nameExists = !!this.customer.name && res.name_exists;
      this.emailExists = !!this.customer.email && res.email_exists;
      this.phoneExists = !!this.customer.phone && res.phone_exists;
    });
  }

  /* ---------- SAVE ---------- */
  isSaveDisabled(): boolean {
    return (
      this.nameRequired || this.nameHasSpace || this.nameTooShort || this.nameExists ||
      this.emailRequired || this.emailHasSpace || this.emailInvalidFormat || this.emailExists ||
      this.phoneRequired || this.phoneInvalidFormat || this.phoneExists ||
      this.addressRequired || this.addressTooShort
    );
  }

  save(): void {
    if (this.isSaveDisabled()) return;

    this.customerService
      .updateCustomer(this.customer.cust_id, this.customer)
      .subscribe(() => this.router.navigate(['/customers']));
  }

  cancel(): void {
    this.router.navigate(['/customers']);
  }

  onCityChange(): void {
    this.customer.state = this.cityStateMap[this.customer.city] || '';
  }
}
