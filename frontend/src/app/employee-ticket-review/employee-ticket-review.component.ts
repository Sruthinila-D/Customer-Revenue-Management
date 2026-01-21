import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TicketService } from '../services/ticket.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-ticket-review.component.html'
})
export class EmployeeTicketReviewComponent implements OnInit {

  ticket: any;
  response: string = '';
  responseHasSpace: boolean = false;
  loading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private ticketService: TicketService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.ticketService.getTicketById(id).subscribe({
      next: (data) => {
        this.ticket = data;
        this.loading = false;
      },
      error: () => {
        alert('Failed to load ticket');
        this.loading = false;
      }
    });
  }

  trimAndValidateResponse(): void {
    this.response = this.response?.trim();
    this.responseHasSpace = !this.response || this.response.length === 0;
  }

  solveTicket(): void {
    this.trimAndValidateResponse();

    if (this.responseHasSpace) {
      alert('Please enter valid resolution details');
      return;
    }

    this.ticketService
      .solveTicket(this.ticket.id, this.response)
      .subscribe({
        next: () => {
          // ✅ Update UI instantly
          this.ticket.status = 'Solved';
        },
        error: () => {
          alert('Failed to solve ticket');
        }
      });
  }
}
