import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerService } from '../../services/customer.service';
import { InvoiceService } from '../../services/invoice.service';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-customer-invoices',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './customer-invoice.component.html',
  styleUrl: './customer-invoice.component.css'
})
export class CustomerInvoiceComponent implements OnInit {

  invoices: any[] = [];
  filteredInvoices: any[] = [];

  loading = true;
  error = '';

  searchText = '';
  statusFilter = 'All';

  currentPage = 1;
  pageSize = 5;

  constructor(
    private customerService: CustomerService,
    private invoiceService: InvoiceService
  ) {}

  ngOnInit(): void {
    const email = localStorage.getItem('email');

    if (!email) {
      this.error = 'No logged-in user';
      this.loading = false;
      return;
    }

    this.customerService.getCustomers().subscribe({
      next: (customers) => {
        const customer = customers.find(c => c.email === email);
        if (!customer) {
          this.error = 'Customer not found';
          this.loading = false;
          return;
        }
        this.loadInvoices(customer.cust_id);
      },
      error: () => {
        this.error = 'Failed to load customer';
        this.loading = false;
      }
    });
  }

  loadInvoices(customerId: number) {
    this.invoiceService.getInvoicesByCustomer(customerId).subscribe({
      next: (data) => {
        this.invoices = data;
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load invoices';
        this.loading = false;
      }
    });
  }

  applyFilters() {
    this.filteredInvoices = this.invoices.filter(inv => {
      const matchesSearch =
        inv.invoice_number
          ?.toLowerCase()
          .includes(this.searchText.toLowerCase());

      const matchesStatus =
        this.statusFilter === 'All' ||
        inv.status === this.statusFilter;

      return matchesSearch && matchesStatus;
    });

    this.currentPage = 1;
  }

  get paginatedInvoices() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredInvoices.slice(start, start + this.pageSize);
  }

  get totalPages() {
    return Math.ceil(this.filteredInvoices.length / this.pageSize);
  }

  changePage(page: number) {
    this.currentPage = page;
  }

downloadPdf(invoice: any) {
  const doc = new jsPDF();

  const primaryColor: [number, number, number] = [40, 116, 240]; // Blue
  const gray: [number, number, number] = [120, 120, 120];

  doc.setTextColor(...primaryColor);
  doc.setFontSize(20);
  doc.text('INVOICE', 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(...gray);
  doc.text('TechNova Solutions', 150, 18);
  doc.text('Chennai, India', 150, 24);
  doc.text('support@technova.com', 150, 30);

  doc.setDrawColor(200);
  doc.line(14, 34, 196, 34);

  doc.setTextColor(0);
  doc.setFontSize(11);

  doc.text('Invoice ID:', 14, 45);
  doc.text(String(invoice.invoice_id ?? '-'), 50, 45);

  doc.text('Invoice No:', 14, 52);
  doc.text(invoice.invoice_number, 50, 52);

  doc.text('Invoice Date:', 14, 59);
  doc.text(String(invoice.invoice_date), 50, 59);

  doc.text('Due Date:', 14, 66);
  doc.text(String(invoice.due_date), 50, 66);


  doc.setFontSize(12);
  doc.text('Bill To', 14, 80);

  doc.setFontSize(11);
  doc.text(`Customer ID: ${invoice.cust_id}`, 14, 88);
  doc.text(`Payment Method: ${invoice.payment_method}`, 14, 95);
  doc.text(`Status: ${invoice.status}`, 14, 102);

  let y = 115;

  // Table Header
  doc.setFillColor(240, 240, 240);
  doc.rect(14, y, 182, 10, 'F');

  doc.setFontSize(11);
  doc.setTextColor(0);
  doc.text('Description', 16, y + 7);
  doc.text('Amount ', 160, y + 7, { align: 'right' });

  y += 18;
  doc.text('Base Amount', 16, y);
  doc.text(`INR ${invoice.subtotal}`, 160, y, { align: 'right' });

  y += 8;
  doc.text('Tax Amount', 16, y);
  doc.text(` ${invoice.tax_amount}`, 160, y, { align: 'right' });

  y += 8;
  doc.text('Discount', 16, y);
  doc.text(`-  ${invoice.discount}`, 160, y, { align: 'right' });

  y += 5;
  doc.line(14, y, 196, y);

  y += 10;
  doc.setFontSize(13);
  doc.setTextColor(...primaryColor);
  doc.text('Total Amount', 16, y);
  doc.text(`INR ${invoice.total_amount}`, 160, y, { align: 'right' });

  doc.setFontSize(10);
  doc.setTextColor(...gray);
  doc.text('Thank you for your business!', 105, 275, { align: 'center' });
  doc.text('This is a system generated invoice.', 105, 282, { align: 'center' });

  doc.save(`Invoice-${invoice.invoice_number}.pdf`);
}


printInvoice(invoice: any) {
  const content = `
    <h2>Invoice</h2>
    <p><strong>Invoice No:</strong> ${invoice.invoice_number}</p>
    <p><strong>Invoice Date:</strong> ${invoice.invoice_date}</p>
    <p><strong>Due Date:</strong> ${invoice.due_date}</p>
    <p><strong>Total:</strong> ₹${invoice.total_amount}</p>
    <p><strong>Status:</strong> ${invoice.status}</p>
  `;

  const win = window.open('', '', 'width=800,height=600');
  win!.document.write(`
    <html>
      <head>
        <title>Invoice</title>
      </head>
      <body>
        ${content}
      </body>
    </html>
  `);
  win!.document.close();
  win!.print();
}

}
