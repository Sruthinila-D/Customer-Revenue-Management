import { Routes } from '@angular/router';

import { LandingComponent } from './landing/landing.component';
import { LoginComponent } from './Auth/login/login.component';

import { LayoutComponent } from './layout/layout.component';
import { CustomerLayoutComponent } from './Customer/customer-layout/customer-layout.component';

import { DashboardComponent } from './dashboard/dashboard.component';
import { CustomerComponent } from './customers/customer/customer.component';
import { CustomerAddComponent } from './customers/customer/customer-add.component';
import { CustomerViewComponent } from './customers/customer/customer-view.component';
import { CustomerEditComponent } from './customers/customer/customer-edit.component';

import { InvoiceComponent } from './invoices/invoice/invoice.component';
import { InvoiceAddComponent } from './invoices/invoice/invoice-add/invoice-add.component';
import { InvoiceViewComponent } from './invoices/invoice/invoice-view/invoice-view.component';

import { PaymentComponent } from './payments/payment/payment.component';
import { PaymentViewComponent } from './payments/payment/payment-view/payment-view.component';

import { CustomerDashboardComponent } from './Customer/customer-dashboard/customer-dashboard.component';
import { CustomerInvoiceComponent } from './Customer/customer-invoice/customer-invoice.component';
import { CustomerInvViewComponent } from './Customer/customer-invoice/customer-inv-view/customer-inv-view.component';
import { CustomerTicketComponent } from './Customer/customer-ticket/customer-ticket.component';
import { CustomerTicketAddComponent } from './Customer/customer-ticket-add/customer-ticket-add.component';
import { EmployeeTicketComponent } from './employee-ticket/employee-ticket.component';
import { EmployeeTicketReviewComponent } from './employee-ticket-review/employee-ticket-review.component';
import { CustomerTicketViewComponent } from './Customer/customer-ticket-view/customer-ticket-view.component';
import { AuthGuard } from './guards/auth.guard';
export const routes: Routes = [

  // 🌐 PUBLIC ROUTES
  { path: '', component: LandingComponent },
  { path: 'login', component: LoginComponent },

  // 🧱 EMPLOYEE LAYOUT
  {
  path: '',
  component: LayoutComponent,
  canActivateChild: [AuthGuard],
  children: [
    { path: 'dashboard', component: DashboardComponent },

    { path: 'customers', component: CustomerComponent },
    { path: 'customers/add', component: CustomerAddComponent },
    { path: 'customers/view/:id', component: CustomerViewComponent },
    { path: 'customers/edit/:id', component: CustomerEditComponent },

    { path: 'invoices', component: InvoiceComponent },
    { path: 'invoices/add', component: InvoiceAddComponent },
    { path: 'invoices/view/:id', component: InvoiceViewComponent },
    {
      path: 'invoices/edit/:id',
      loadComponent: () =>
        import('./invoices/invoice/invoice-edit/invoice-edit.component')
          .then(m => m.InvoiceEditComponent)
    },

    { path: 'payments', component: PaymentComponent },
    { path: 'payments/view/:id', component: PaymentViewComponent },
    { path: 'tickets', component: EmployeeTicketComponent },
    { path: 'tickets/review/:id', component: EmployeeTicketReviewComponent }
  ]
},


  // 👤 CUSTOMER LAYOUT
  {
  path: 'customer',
  component: CustomerLayoutComponent,
  canActivateChild: [AuthGuard],
  children: [
    { path: 'dashboard', component: CustomerDashboardComponent },
    { path: 'invoice', component: CustomerInvoiceComponent },
    { path: 'invoice/view/:id', component: CustomerInvViewComponent },
    { path: 'tickets', component: CustomerTicketComponent },
    {
      path: 'tickets/view/:id',
      loadComponent: () =>
        import('./Customer/customer-ticket-view/customer-ticket-view.component')
          .then(m => m.CustomerTicketViewComponent)
    }
  ]
}

];
