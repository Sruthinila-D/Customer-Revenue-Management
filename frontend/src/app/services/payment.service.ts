import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private apiUrl = 'http://localhost:3000/payments';

  constructor(private http: HttpClient) {}

  getPayments() {
    return this.http.get<any[]>(this.apiUrl);
  }

  getPaymentById(id: number) {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  markAsPaid(id: number) {
    return this.http.put(`${this.apiUrl}/${id}/pay`, {});
  }
}
