import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TicketService {

  private baseUrl = 'http://localhost:3000/tickets';

  constructor(private http: HttpClient) {}

  createTicket(data: any) {
    return this.http.post(this.baseUrl, data);
  }

  getTicketsByCustomer(customer_id: number) {
    return this.http.get<any[]>(
      `${this.baseUrl}/customer/${customer_id}`
    );
  }

  getTicketById(id: number) {
    return this.http.get<any>(
      `${this.baseUrl}/${id}`
    );
  }

  getAllTickets() {
  return this.http.get<any[]>(
    'http://localhost:3000/tickets'
  );
}

solveTicket(ticketId: number, response: string) {
  return this.http.post(
    `http://localhost:3000/tickets/${ticketId}/solve`,
    { response }
  );

}
}