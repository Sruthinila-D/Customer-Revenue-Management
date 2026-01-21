import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TicketService } from '../services/ticket.service';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './employee-ticket.component.html'
})
export class EmployeeTicketComponent implements OnInit {

  tickets: any[] = [];

  searchTicketId: string = '';
  fromDate: string = '';
  toDate: string = '';
  statusFilter: string = '';
  dateError = false;



  constructor(private ticketService: TicketService) {}

  ngOnInit(): void {
    this.ticketService.getAllTickets().subscribe(data => {
      this.tickets = data;
    });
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
      return []; // Stop filtering if invalid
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


  getStatusClass(status: string) {
    if (status === 'Open') return 'bg-warning text-dark';
    if (status === 'Solved') return 'bg-success';
    return 'bg-secondary';
  }
}
