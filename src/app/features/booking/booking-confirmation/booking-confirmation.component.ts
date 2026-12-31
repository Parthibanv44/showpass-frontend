import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  TicketService,
  TicketResponse,
} from '../../../core/services/ticket.service';
import QRCode from 'qrcode';

@Component({
  selector: 'app-booking-confirmation',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './booking-confirmation.component.html',
  styleUrl: './booking-confirmation.component.scss',
})
export class BookingConfirmationComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private ticketService = inject(TicketService);
  qrCodeDataUrls: Record<string, string> = {};

  orderId = '';
  tickets: TicketResponse[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.orderId = this.route.snapshot.paramMap.get('orderId') || '';

    if (!this.orderId) {
      this.errorMessage = 'Invalid booking reference.';
      this.isLoading = false;
      return;
    }

    this.loadTickets();
  }

  async loadTickets(): Promise<void> {
    this.ticketService.getMyTickets().subscribe({
      next: async (response) => {
        this.tickets = response.filter(
          (ticket) => ticket.orderId === this.orderId,
        );

        if (this.tickets.length === 0) {
          this.errorMessage = 'No tickets found for this booking.';
          this.isLoading = false;
          return;
        }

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
        this.errorMessage = 'Unable to load your booking tickets.';
        this.isLoading = false;
      },
    });
  }

  goToEvents(): void {
  this.router.navigate(['/']);
}
}
