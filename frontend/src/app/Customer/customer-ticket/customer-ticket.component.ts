import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../services/ticket.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-customer-ticket',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './customer-ticket.component.html',
  styleUrls: ['./customer-ticket.component.css']
})
export class CustomerTicketComponent implements OnInit {
  tickets: any[] = [];
  showForm = false;
  subject = '';
  description = '';
    searchTicketId: string = '';
  fromDate: string = '';
  toDate: string = '';
  statusFilter: string = '';
  currentPage = 1;
itemsPerPage = 5;
totalPages = 0;
dateError = false;
showSuccessPopup = false;
successMessage = 'Ticket raised successfully!';


  constructor(
    private ticketService: TicketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTickets();
  }

  loadTickets(): void {
    const customerId = Number(localStorage.getItem('customer_id'));
    console.log('Customer ID:', customerId);
    
    if (!customerId) {
      console.error('No customer ID found');
      return;
    }
    
    this.ticketService.getTicketsByCustomer(customerId).subscribe({
      next: (data) => {
        console.log('Tickets received:', data);
        this.tickets = data;
      },
      error: (err) => {
        console.error('Error loading tickets:', err);
        alert('Failed to load tickets');
      }
    });
  }

  raiseTicket(): void {
    const customerId = Number(localStorage.getItem('customer_id'));

    if (!customerId || customerId <= 0) {
      alert('Customer not logged in properly');
      return;
    }

    if (!this.subject.trim() || !this.description.trim()) {
      alert('Subject and description are required');
      return;
    }

    this.ticketService.createTicket({
      customer_id: customerId,
      subject: this.subject,
      description: this.description
    }).subscribe({
      next: () => {
  this.showSuccessPopup = true;

  // Reset form
  this.subject = '';
  this.description = '';
  this.showForm = false;

  this.loadTickets();

  setTimeout(() => {
    this.showSuccessPopup = false;
  }, 4000);
}
,
      error: (err) => {
        console.error('Error raising ticket:', err);
        alert('Failed to raise ticket');
      }
    });
  }

  getStatusClass(status: string): string {
    if (status === 'Open') return 'bg-warning text-dark';
    if (status === 'Solved') return 'bg-success text-white';
    return 'bg-secondary text-white';
  }

  viewTicket(id: number): void {
    console.log('View ticket clicked, id =', id);
    this.router.navigate(['/customer/tickets/view', id]);
  }

  filteredTickets() {

  // Reset error
  this.dateError = false;

  // Validate date range
  if (this.fromDate && this.toDate) {
    const from = new Date(this.fromDate);
    const to = new Date(this.toDate);

    if (to < from) {
      this.dateError = true;
      return []; 
    }
  }

  return this.tickets.filter(t => {

    const matchId =
      !this.searchTicketId ||
      t.id.toString().includes(this.searchTicketId);

    const matchStatus =
      !this.statusFilter ||
      t.status === this.statusFilter;

    const ticketDate = new Date(t.created_at);
    const from = this.fromDate ? new Date(this.fromDate) : null;
    const to = this.toDate ? new Date(this.toDate) : null;

    const matchFrom = !from || ticketDate >= from;
    const matchTo = !to || ticketDate <= to;

    return matchId && matchStatus && matchFrom && matchTo;
  });
}



resetFilters() {
  this.searchTicketId = '';
  this.fromDate = '';
  this.toDate = '';
  this.statusFilter = '';
  this.dateError = false;
}

  closeForm(): void {
    this.showForm = false;
    this.subject = '';
    this.description = '';
  }
}