import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { PaymentService } from '../../services/payment.service';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './payment.component.html'
})
export class PaymentComponent implements OnInit {

  payments: any[] = [];

  constructor(
    private paymentService: PaymentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.paymentService.getPayments().subscribe(data => {
      this.payments = data;
    });
  }

  viewPayment(id: number) {
    this.router.navigate(['/payments/view', id]);
  }
}
