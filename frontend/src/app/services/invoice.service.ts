import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {

  private apiUrl = 'http://localhost:3000/invoices';

  constructor(private http: HttpClient) {}

  getInvoices() {
    return this.http.get<any[]>(this.apiUrl);
  }

  getInvoiceById(id: number) {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  createInvoice(invoice: any) {
    return this.http.post(this.apiUrl, invoice);
  }

  markAsPaid(id: number) {
  return this.http.put(`http://localhost:3000/invoices/${id}/pay`, {});
}

getRecentInvoices() {
  return this.http.get<any[]>('http://localhost:3000/invoices/recent');
}

getInvoicesByCustomer(customerId: number) {
  return this.http.get<any[]>(
    `http://localhost:3000/invoices/customer/${customerId}`
  );
}

updateInvoice(id: number, data: any) {
  return this.http.put(`${this.apiUrl}/${id}`, data);
}

getNextInvoiceId() {
  return this.http.get<{ next_invoice_id: string }>(
    'http://localhost:3000/invoices/next-invoice-id'
  );
}

}
