import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer.service';

@Component({
  selector: 'app-customer-add',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
<div class="container mt-4">
  <div class="row justify-content-center">
    <div class="col-md-8">
      <div class="card shadow-sm">
        <div class="card-body">

          <h5 class="mb-4 text-center">Add New Customer</h5>

          <form novalidate>

            <!-- Customer ID -->
            <div class="mb-2">
              <label class="form-label fw-semibold text-muted">Customer ID</label>
              <input class="form-control form-control-sm"
                     [value]="nextCustomerId" readonly />
            </div>

            <!-- Name -->
            <div class="mb-2">
              <label class="form-label fw-semibold text-muted">Customer Name</label>
              <input class="form-control form-control-sm"
                     [(ngModel)]="name"
                     name="name"
                     (blur)="validateName()"
                     placeholder="Enter Name" />

              <div class="text-danger small" *ngIf="nameRequired">Name is required</div>
              <div class="text-danger small" *ngIf="nameHasSpace">No leading or trailing spaces</div>
              <div class="text-danger small" *ngIf="nameTooShort">Minimum 4 characters required</div>
              <div class="text-danger small" *ngIf="nameExists">Name already exists</div>
            </div>

            <!-- Email -->
            <div class="mb-2">
              <label class="form-label fw-semibold text-muted">Email</label>
              <input class="form-control form-control-sm"
                     [(ngModel)]="email"
                     name="email"
                     (blur)="validateEmail()"
                     placeholder="Enter Email" />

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
                     [(ngModel)]="phone"
                     name="phone"
                     maxlength="10"
                     (blur)="validatePhone()"
                     placeholder="Enter Contact Number" />

              <div class="text-danger small" *ngIf="phoneRequired">Phone number is required</div>
              <div class="text-danger small" *ngIf="phoneInvalidFormat">
                Phone must be exactly 10 digits (numbers only)
              </div>
              <div class="text-danger small" *ngIf="phoneExists">Phone already exists</div>
            </div>

            <!-- Address -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">Address</label>
              <textarea class="form-control form-control-sm"
                        rows="2"
                        [(ngModel)]="address"
                        name="address"
                        (blur)="validateAddress()"
                        placeholder="Enter Address"></textarea>

              <div class="text-danger small" *ngIf="addressRequired">Address is required</div>
              <div class="text-danger small" *ngIf="addressTooShort">
  Address must be at least 10 characters
</div>

            </div>

            <!-- City -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">City</label>
              <select class="form-select form-select-sm"
                      [(ngModel)]="city"
                      name="city"
                      (change)="onCityChange()"
                      (blur)="cityRequired = !city">
                <option value="">Select City</option>
                <option *ngFor="let c of cities" [value]="c">{{ c }}</option>
              </select>

              <div class="text-danger small" *ngIf="cityRequired">City is required</div>
            </div>

            <!-- State -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">State</label>
              <select class="form-select form-select-sm" disabled>
                <option>{{ state || 'State' }}</option>
              </select>
            </div>

            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">GST Number</label>
  <input class="form-control form-control-sm"
         [(ngModel)]="gst_number"
         name="gst"
         maxlength="15"
         (blur)="validateGST()"
         placeholder="Enter GST Number" />

  <div class="text-danger small" *ngIf="gstRequired">
    GST number is required
  </div>
  <div class="text-danger small" *ngIf="gstHasSpace">
    GST cannot contain spaces
  </div>
  <div class="text-danger small" *ngIf="gstInvalidLength">
    GST number must be exactly 15 characters
  </div>
</div>


            <!-- Customer Type -->
            <div class="mb-2">
            <label class="form-label fw-semibold text-muted">Customer Type</label>
              <select class="form-select form-select-sm"
                      [(ngModel)]="customer_type"
                      name="customer_type"
                      (blur)="customerTypeRequired = !customer_type">
                <option value="">Select Customer Type</option>
                <option value="Individual">Individual</option>
                <option value="Business">Business</option>
              </select>

              <div class="text-danger small" *ngIf="customerTypeRequired">
                Customer type is required
              </div>
            </div>

            <!-- Status -->
            <div class="mb-3">
            <label class="form-label fw-semibold text-muted">Status</label>
              <select class="form-select form-select-sm"
                      [(ngModel)]="status"
                      name="status">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <!-- Buttons -->
            <div class="d-flex justify-content-end gap-2">
              <button class="btn btn-sm btn-outline-secondary"
                      type="button"
                      (click)="cancel()">Cancel</button>

              <button class="btn btn-sm btn-primary"
                      type="button"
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
  color: #28a745;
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
export class CustomerAddComponent implements OnInit {

  name = '';
  email = '';
  phone = '';
  address = '';
  city = '';
  state = '';
  gst_number = '';
  customer_type = '';
  status = 'active';
  nextCustomerId!: number;

  // Required flags
  nameRequired = false;
  emailRequired = false;
  phoneRequired = false;
  addressRequired = false;
  cityRequired = false;
  gstRequired = false;
  customerTypeRequired = false;

  // Validation flags
  nameHasSpace = false;
  nameTooShort = false;
  emailHasSpace = false;
  emailInvalidFormat = false;
  phoneInvalidFormat = false;
  gstHasSpace = false;
  addressTooShort = false;
  gstInvalidLength = false;


  // Duplicate flags
  nameExists = false;
  emailExists = false;
  phoneExists = false;
  showSuccessPopup = false;
successMessage = 'Customer added successfully!';


  cityStateMap: { [key: string]: string } = {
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

  constructor(private customerService: CustomerService,
              private router: Router) {}

  ngOnInit(): void {
    this.customerService.getNextCustomerId()
      .subscribe(res => this.nextCustomerId = res.next_cust_id);
  }

validateName() {
  // 🔁 Reset all flags first
  this.nameRequired = false;
  this.nameHasSpace = false;
  this.nameTooShort = false;
  this.nameExists = false;

  if (!this.name) {
    this.nameRequired = true;
    return;
  }

  if (this.name !== this.name.trim()) {
    this.nameHasSpace = true;
    return;
  }

  // Normalize
  this.name = this.name.trim();

  if (this.name.length < 4) {
    this.nameTooShort = true;
    return;
  }

  this.checkNameDuplicate();
}


validateEmail() {
  this.emailRequired = false;
  this.emailHasSpace = false;
  this.emailInvalidFormat = false;
  this.emailExists = false; 

  if (!this.email) {
    this.emailRequired = true;
    return;
  }

  if (/\s/.test(this.email)) {
    this.emailHasSpace = true;
    return;
  }

  this.email = this.email.trim();

  const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
  if (!gmailRegex.test(this.email)) {
    this.emailInvalidFormat = true;
    return;
  }

  this.checkDuplicates();
}


validatePhone() {
  this.phoneRequired = false;
  this.phoneInvalidFormat = false;
  this.phoneExists = false;

  if (!this.phone) {
    this.phoneRequired = true;
    return;
  }

  this.phone = this.phone.trim();
  const phoneRegex = /^[0-9]{10}$/;

  if (!phoneRegex.test(this.phone)) {
    this.phoneInvalidFormat = true;
    return;
  }

  this.checkDuplicates();
}

validateAddress() {
  this.addressRequired = false;
  this.addressTooShort = false;

  if (!this.address) {
    this.addressRequired = true;
    return;
  }

  this.address = this.address.trim();

  if (this.address.length < 10) {
    this.addressTooShort = true;
  }
}


  validateGST() {
  this.gstRequired = false;
  this.gstHasSpace = false;
  this.gstInvalidLength = false;

  if (!this.gst_number) {
    this.gstRequired = true;
    return;
  }

  // Normalize
  this.gst_number = this.gst_number.trim();

  if (/\s/.test(this.gst_number)) {
    this.gstHasSpace = true;
    return;
  }

  if (this.gst_number.length !== 15) {
    this.gstInvalidLength = true;
    return;
  }

}


  onCityChange() {
    this.cityRequired = !this.city;
    this.state = this.cityStateMap[this.city] || '';
  }

checkDuplicates() {
  if (!this.name && !this.email && !this.phone) {
    this.nameExists = false;
    this.emailExists = false;
    this.phoneExists = false;
    return;
  }
}
checkNameDuplicate() {
  this.customerService
    .checkCustomerExists({ name: this.name })
    .subscribe(res => {
      this.nameExists = res.name_exists;
    });

  this.customerService.checkCustomerExists({
    name: this.name || null,
    email: this.email || null,
    phone: this.phone || null
  }).subscribe(res => {
    this.nameExists = res.name_exists;
    this.emailExists = res.email_exists;
    this.phoneExists = res.phone_exists;
  });
}


  isSaveDisabled(): boolean {
    return (
      this.nameRequired || this.nameHasSpace || this.nameTooShort || this.nameExists ||
      this.emailRequired || this.emailHasSpace || this.emailInvalidFormat || this.emailExists ||
      this.phoneRequired || this.phoneInvalidFormat || this.phoneExists ||
      this.addressRequired || this.addressTooShort ||this.cityRequired ||
      this.gstRequired || this.gstHasSpace || this.gstInvalidLength ||
      !this.customer_type
    );
  }

  save() {
    if (this.isSaveDisabled()) return;

    this.customerService.addCustomer({
      name: this.name,
      email: this.email,
      phone: this.phone,
      address: this.address,
      city: this.city,
      state: this.state,
      gst_number: this.gst_number,
      customer_type: this.customer_type,
      status: this.status
    }).subscribe({
    next: () => {
      this.showSuccessPopup = true;

      setTimeout(() => {
        this.showSuccessPopup = false;
        this.router.navigate(['/customers']);
      }, 4000);
    },
    error: () => {
      alert('Failed to add customer');
    }
  });
}

  cancel() {
    this.router.navigate(['/customers']);
  }
}


