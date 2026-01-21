import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterModule } from '@angular/router';
import { Chart, registerables } from 'chart.js';

import { CustomerService } from '../../services/customer.service';
import { InvoiceService } from '../../services/invoice.service';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink],
  templateUrl: './customer-dashboard.component.html',
  styleUrl: './customer-dashboard.component.css'
})
export class CustomerDashboardComponent implements OnInit {

  customer: any = null;
  invoices: any[] = [];

  loading = true;
  error = '';

  // Dashboard stats
  totalRevenue = 0;
  outstandingAmount = 0;
  pendingCount = 0;

  // Chart instance
  revenueChart: Chart | null = null;

  constructor(
    private customerService: CustomerService,
    private invoiceService: InvoiceService
  ) {
    Chart.register(...registerables);
  }

  ngOnInit(): void {
    const email = localStorage.getItem('email');

    if (!email) {
      this.error = 'No logged-in email found';
      this.loading = false;
      return;
    }

    this.customerService.getCustomers().subscribe({
      next: (customers) => {
        this.customer = customers.find(c => c.email === email);

        if (!this.customer) {
          this.error = 'Customer not found';
          this.loading = false;
          return;
        }

        this.loadInvoices(this.customer.cust_id);
      },
      error: () => {
        this.error = 'Failed to load customer';
        this.loading = false;
      }
    });
  }

  loadInvoices(cust_id: number): void {
    this.invoiceService.getInvoicesByCustomer(cust_id).subscribe({
      next: (data) => {
        this.invoices = data || [];
        this.calculateStats();
        this.initRevenueChart();
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load invoices';
        this.loading = false;
      }
    });
  }

calculateStats(): void {

  const paidInvoices = this.invoices.filter(
    i => i.status?.toLowerCase() === 'paid'
  );

  this.totalRevenue = paidInvoices.reduce(
    (sum, i) => sum + Number(i.total_amount || 0),
    0
  );

  const pendingInvoices = this.invoices.filter(
    i => i.status?.toLowerCase() !== 'paid'
  );

  this.pendingCount = pendingInvoices.length;

  this.outstandingAmount = pendingInvoices.reduce(
    (sum, i) => sum + Number(i.total_amount || 0),
    0
  );
}


initRevenueChart(): void {
  if (this.revenueChart) {
    this.revenueChart.destroy();
  }

  const months = ['Oct', 'Nov', 'Dec', 'Jan'];

  const monthlyRevenue: { [key: string]: number } = {
    Oct: 12000,
    Nov: 18000,
    Dec: 26000
  };

  this.invoices.forEach(inv => {
    if (inv.status?.toLowerCase() !== 'paid') return;

    const date = new Date(inv.invoice_date);
    const month = date.toLocaleString('default', { month: 'short' });

    if (months.includes(month)) {
      monthlyRevenue[month] =
        (monthlyRevenue[month] || 0) + Number(inv.total_amount || 0);
    }
  });

  const labels: string[] = [];
  const data: number[] = [];

  months.forEach(m => {
    if (monthlyRevenue[m] !== undefined) {
      labels.push(m);
      data.push(monthlyRevenue[m]);
    }
  });

  this.revenueChart = new Chart('revenueChart', {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          data,
          borderColor: '#0b63f6',
          backgroundColor: 'rgba(11, 99, 246, 0.15)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
          pointHoverRadius: 7,
          pointBackgroundColor: '#0b63f6',
          pointHoverBackgroundColor: '#0b63f6'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: () => 'Revenue',
            label: (ctx) => `₹${ctx.parsed.y}`
          }
        }
      },
      scales: {
        y: {
          ticks: {
            callback: (value) => `₹${value}`
          },
          grid: {
            color: '#e9ecef'
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      }
    }
  });
}


}
