import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { TicketService } from '../../services/ticket.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  templateUrl: './customer-ticket-view.component.html'
})
export class CustomerTicketViewComponent implements OnInit {

  ticket: any;
  loading = true;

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
}
