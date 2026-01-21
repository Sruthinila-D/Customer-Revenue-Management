import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { InvoiceService } from '../services/invoice.service';
import { DashboardService } from '../services/dashboard.service';
import { CustomerService } from '../services/customer.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {

  totalRevenue = 0;
  outstandingBalance = 0;
  activeClients = 0;
  newClientsThisMonth = 0;

  pendingInvoicesCount = 0;
  recentInvoices: any[] = [];

  revenueChart!: Chart;

  constructor(
    private invoiceService: InvoiceService,
    private dashboardService: DashboardService,
    private customerService: CustomerService
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.loadCustomers();
    this.loadInvoices();
  }

  loadStats(): void {
    this.dashboardService.getStats().subscribe(data => {
      this.totalRevenue = data.totalRevenue;
      this.outstandingBalance = data.outstandingBalance;
      this.activeClients = data.activeClients;
    });
  }

  loadCustomers(): void {
    this.customerService.getCustomers().subscribe(customers => {
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      this.activeClients = customers.filter(
        (c: any) => c.status === 'active'
      ).length;

      this.newClientsThisMonth = customers.filter((c: any) => {
        if (!c.created_at) return false;
        const created = new Date(c.created_at);
        return (
          created.getMonth() === currentMonth &&
          created.getFullYear() === currentYear
        );
      }).length;
    });
  }

  loadInvoices(): void {
    this.invoiceService.getInvoices().subscribe(invoices => {

      // Total revenue (PAID)
      this.totalRevenue = invoices
        .filter((i: any) => i.status?.toLowerCase() === 'paid')
        .reduce((sum: number, i: any) => sum + Number(i.total_amount), 0);

      // Outstanding balance
      const pendingOrOverdue = invoices.filter(
        (i: any) =>
          i.status?.toLowerCase() === 'pending' ||
          i.status?.toLowerCase() === 'overdue'
      );

      this.pendingInvoicesCount = invoices.filter(
        (i: any) => i.status?.toLowerCase() === 'pending'
      ).length;

      this.outstandingBalance = pendingOrOverdue.reduce(
        (sum: number, i: any) => sum + Number(i.total_amount),
        0
      );

      // Recent invoices
      this.recentInvoices = invoices
        .sort(
          (a: any, b: any) =>
            new Date(b.invoice_date).getTime() -
            new Date(a.invoice_date).getTime()
        )
        .slice(0, 5);

      // Build chart
      this.buildRevenueChart(invoices);
    });
  }

  buildRevenueChart(invoices: any[]): void {

  // 1️⃣ Required month order
  const months = ['Oct', 'Nov', 'Dec', 'Jan'];

  // 2️⃣ Dummy data ONLY for Oct–Dec
  const monthlyRevenue: { [key: string]: number } = {
    Oct: 42000,
    Nov: 55000,
    Dec: 68000
  };

  // 3️⃣ Add REAL invoice data (Jan onwards)
  invoices.forEach(inv => {
    if (inv.status?.toLowerCase() !== 'paid') return;

    const date = new Date(inv.invoice_date);
    const month = date.toLocaleString('default', { month: 'short' });

    if (months.includes(month)) {
      monthlyRevenue[month] =
        (monthlyRevenue[month] || 0) + Number(inv.total_amount);
    }
  });

  // 4️⃣ Build labels & data in correct order
  const labels: string[] = [];
  const data: number[] = [];

  months.forEach(month => {
    if (monthlyRevenue[month] !== undefined) {
      labels.push(month);
      data.push(monthlyRevenue[month]);
    }
  });

  // 5️⃣ Destroy old chart if exists
  if (this.revenueChart) {
    this.revenueChart.destroy();
  }

  // 6️⃣ Create chart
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
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: () => 'This Month',
            label: (ctx) => `₹${ctx.parsed.y}`
          }
        }
      },
      scales: {
        y: {
          ticks: {
            callback: (value) => '₹' + value
          }
        }
      }
    }
  });
}
}