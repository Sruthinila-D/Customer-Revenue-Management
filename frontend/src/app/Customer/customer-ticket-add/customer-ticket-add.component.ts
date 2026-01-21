import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TicketService } from '../../services/ticket.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer-ticket-add.component.html'
})
export class CustomerTicketAddComponent {

  subject = '';
  description = '';

  subjectSpaceOnly = false;
  descriptionSpaceOnly = false;

  constructor(
    private ticketService: TicketService,
    private router: Router
  ) {}

  /* ---------- REAL-TIME RESET ---------- */
  onSubjectInput() {
    this.subjectSpaceOnly = false;
  }

  onDescriptionInput() {
    this.descriptionSpaceOnly = false;
  }

  /* ---------- VALIDATION ---------- */
  validateSubject() {
    this.subjectSpaceOnly =
      this.subject.length > 0 && this.subject.trim().length === 0;
  }

  validateDescription() {
    this.descriptionSpaceOnly =
      this.description.length > 0 && this.description.trim().length === 0;
  }

  /* ---------- SUBMIT ---------- */
  submit() {
    this.validateSubject();
    this.validateDescription();

    if (this.subjectSpaceOnly || this.descriptionSpaceOnly) return;

    const customerIdStr = localStorage.getItem('customer_id');
    if (!customerIdStr) {
      alert('Customer not logged in properly');
      this.router.navigate(['/customer/login']);
      return;
    }

    this.ticketService.createTicket({
      customer_id: Number(customerIdStr),
      subject: this.subject.trim(),
      description: this.description.trim()
    }).subscribe({
      next: () => this.router.navigate(['/customer/tickets']),
      error: () => alert('Failed to raise ticket')
    });
  }

  close() {
    this.router.navigate(['/customer/tickets']);
  }
}
