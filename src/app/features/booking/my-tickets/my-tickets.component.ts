import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import QRCode from 'qrcode';
import {
  TicketService,
  TicketResponse,
} from '../../../core/services/ticket.service';

@Component({
  selector: 'app-my-tickets',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-tickets.component.html',
  styleUrl: './my-tickets.component.scss',
})
export class MyTicketsComponent implements OnInit {
  private ticketService = inject(TicketService);
  private router = inject(Router);

  tickets: TicketResponse[] = [];
  qrCodeDataUrls: Record<string, string> = {};

  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadTickets();
  }

  async loadTickets(): Promise<void> {
    this.isLoading = true;
    this.errorMessage = '';

    this.ticketService.getMyTickets().subscribe({
      next: async (response) => {
        this.tickets = response;

        try {
          for (const ticket of this.tickets) {
            this.qrCodeDataUrls[ticket.id] = await QRCode.toDataURL(
              ticket.qrToken,
              {
                width: 220,
                margin: 2,
                errorCorrectionLevel: 'H',
              },
            );
          }
        } catch (error) {
          console.error('QR generation failed:', error);
          this.errorMessage = 'Unable to generate ticket QR codes.';
        } finally {
          this.isLoading = false;
        }
      },
      error: (error) => {
        console.error('Failed to load tickets:', error);
        this.errorMessage = 'Unable to load your tickets.';
        this.isLoading = false;
      },
    });
  }

  viewBooking(orderId: string): void {
    this.router.navigate(['/booking-confirmation', orderId]);
  }

  goToEvents(): void {
    this.router.navigate(['/']);
  }

  get issuedCount(): number {
    return this.tickets.filter((ticket) => ticket.status === 'ISSUED').length;
  }

  get checkedInCount(): number {
    return this.tickets.filter((ticket) => ticket.status === 'CHECKED_IN')
      .length;
  }
}
