import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { InvoiceService } from '../../../services/invoice.service';

@Component({
  selector: 'app-customer-inv-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './customer-inv-view.component.html'
})
export class CustomerInvViewComponent implements OnInit {

  invoice: any;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private invoiceService: InvoiceService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.invoiceService.getInvoiceById(id).subscribe({
      next: (data) => {
        this.invoice = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
