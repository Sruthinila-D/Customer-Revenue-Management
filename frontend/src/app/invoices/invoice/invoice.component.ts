import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { InvoiceService } from '../../services/invoice.service';
import { CustomerService } from '../../services/customer.service';

import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';


@Component({
  selector: 'app-invoice',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './invoice.component.html'
})
export class InvoiceComponent implements OnInit {

  invoices: any[] = [];
  filteredInvoices: any[] = [];
  paginatedInvoices: any[] = [];
customers: any[] = [];
customerMap: { [key: number]: string } = {};

  searchTerm = '';
  selectedStatus = '';
  searchInvoiceId = '';
searchInvoiceNumber = '';
searchCustomerId = '';



  currentPage = 1;
  itemsPerPage = 5;
  totalPages = 0;
recentCustomerId: number | null = null;
  selectedCustomerId: number | null | undefined;
  constructor(
    private invoiceService: InvoiceService,
    private router: Router,
    private customerService: CustomerService,
  ) {}

  ngOnInit(): void {

  // 1️⃣ Load customers first
  this.customerService.getCustomers().subscribe(customers => {
    this.customers = customers;

    // Build customer map → O(1) lookup
    customers.forEach(c => {
      this.customerMap[c.cust_id] = c.name;
    });

    // 2️⃣ Load invoices AFTER customers
    this.invoiceService.getInvoices().subscribe(data => {
  this.invoices = data
    .map(inv => ({
      ...inv,
      customer_name: this.customerMap[inv.cust_id] || '—'
    }))
    .sort((a, b) =>
      new Date(b.invoice_date).getTime() -
      new Date(a.invoice_date).getTime()
    );

  this.applyFilters();
});

  });
}


  applyFilters(): void {
const customerIdTerm = this.searchCustomerId.trim();

this.filteredInvoices = this.invoices.filter(i => {

  // 🔍 Invoice ID filter
  if (this.searchInvoiceId && !i.invoice_id?.toString().includes(this.searchInvoiceId)) {
    return false;
  }

  // 🔍 Customer ID filter
  if (customerIdTerm && !i.cust_id?.toString().includes(customerIdTerm)) {
    return false;
  }

  // 📌 Status filter
  if (
    this.selectedStatus &&
    i.status?.toLowerCase() !== this.selectedStatus
  ) {
    return false;
  }

  return true;
});


  this.currentPage = 1;
  this.updatePagination();
}


  updatePagination(): void {
    this.totalPages = Math.ceil(
      this.filteredInvoices.length / this.itemsPerPage
    );

    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;

    this.paginatedInvoices = this.filteredInvoices.slice(start, end);
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.updatePagination();
  }

  viewInvoice(id: number) {
    this.router.navigate(['/invoices/view', id]);
  }

  addInvoice() {
    this.router.navigate(['/invoices/add']);
  }

  editInvoice(id: number) {
  this.router.navigate(['/invoices/edit', id]);
}


downloadPdf(invoice: any) {
  const doc = new jsPDF();

  /* =========================
     COLORS (TUPLES – TS SAFE)
  ========================= */
  const primaryColor: [number, number, number] = [40, 116, 240]; // Blue
  const gray: [number, number, number] = [120, 120, 120];

  /* =========================
     HEADER
  ========================= */
  doc.setTextColor(...primaryColor);
  doc.setFontSize(20);
  doc.text('INVOICE', 14, 20);

  doc.setFontSize(10);
  doc.setTextColor(...gray);
  doc.text('TechNova Solutions', 150, 18);
  doc.text('Chennai, India', 150, 24);
  doc.text('support@technova.com', 150, 30);

  // Divider
  doc.setDrawColor(200);
  doc.line(14, 34, 196, 34);

  /* =========================
     INVOICE META
  ========================= */
  doc.setTextColor(0);
  doc.setFontSize(11);

  doc.text('Invoice ID:', 14, 45);
  doc.text(String(invoice.invoice_id), 50, 45);

  doc.text('Invoice No:', 14, 52);
  doc.text(invoice.invoice_number, 50, 52);

  doc.text('Invoice Date:', 14, 59);
  doc.text(String(invoice.invoice_date), 50, 59);

  doc.text('Due Date:', 14, 66);
  doc.text(String(invoice.due_date), 50, 66);

  /* =========================
     CUSTOMER DETAILS
  ========================= */
  doc.setFontSize(12);
  doc.text('Bill To', 14, 80);

  doc.setFontSize(11);
  doc.text(`Customer ID: ${invoice.cust_id}`, 14, 88);
  doc.text(`Customer Name: ${invoice.customer_name}`, 14, 95);
  doc.text(`Billing Reason: ${invoice.billing_reason}`, 14, 102);
  doc.text(`Payment Method: ${invoice.payment_method}`, 14, 109);
  doc.text(`Status: ${invoice.status}`, 14, 117);

  /* =========================
     AMOUNT TABLE
  ========================= */
  let y = 125;

  // Table Header Background
  doc.setFillColor(240, 240, 240);
  doc.rect(14, y, 182, 10, 'F');

  doc.setFontSize(11);
  doc.text('Description', 16, y + 7);
  doc.text('Amount', 160, y + 7, { align: 'right' });

  y += 18;
  doc.text('Base Amount', 16, y);
  doc.text(`INR ${invoice.subtotal}`, 160, y, { align: 'right' });

  y += 8;
  doc.text('Tax Amount', 16, y);
  doc.text(` ${invoice.tax_amount}`, 160, y, { align: 'right' });

  y += 8;
  doc.text('Discount', 16, y);
  doc.text(`-  ${invoice.discount}`, 160, y, { align: 'right' });

  // Divider
  y += 5;
  doc.line(14, y, 196, y);

  /* =========================
     TOTAL
  ========================= */
  y += 10;
  doc.setFontSize(13);
  doc.setTextColor(...primaryColor);
  doc.text('Total Amount', 16, y);
  doc.text(`INR ${invoice.total_amount}`, 160, y, { align: 'right' });

  /* =========================
     FOOTER
  ========================= */
  doc.setFontSize(10);
  doc.setTextColor(...gray);
  doc.text('Thank you for your business!', 105, 275, { align: 'center' });
  doc.text('This is a system generated invoice.', 105, 282, { align: 'center' });

  /* =========================
     SAVE PDF
  ========================= */
  doc.save(`Invoice-${invoice.invoice_number}.pdf`);

  this.openDropdownId = null;
}



downloadExcel(invoice: any) {
  const data = [
    {
      'Invoice No': invoice.invoice_number,
      'Customer ID': invoice.customer_id,
      'Invoice Date': invoice.invoice_date,
      'Due Date': invoice.due_date,
      'Total Amount': invoice.total_amount,
      'Status': invoice.status
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Invoice');

  const excelBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array'
  });

  const blob = new Blob([excelBuffer], {
    type: 'application/octet-stream'
  });

  saveAs(blob, `Invoice-${invoice.invoice_number}.xlsx`);

  this.openDropdownId = null;
}



printInvoice(invoice: any) {
  const printContent = `
    <h2>Invoice</h2>
    <p><strong>Invoice No:</strong> ${invoice.invoice_number}</p>
    <p><strong>Customer ID:</strong> ${invoice.customer_id}</p>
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
        ${printContent}
      </body>
    </html>
  `);

  win!.document.close();
  win!.print();

  this.openDropdownId = null;
}


openDropdownId: number | null = null;

toggleDropdown(id: number, event: MouseEvent) {
  event.stopPropagation();
  this.openDropdownId = this.openDropdownId === id ? null : id;
}
@HostListener('document:click')
closeDropdown() {
  this.openDropdownId = null;
}



}
function saveAs(blob: Blob, arg1: string) {
  throw new Error('Function not implemented.');
}

