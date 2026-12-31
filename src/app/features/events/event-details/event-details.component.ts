import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { forkJoin } from 'rxjs';

import {
  EventService,
  EventApiResponse,
  VenueApiResponse,
  TicketTypeApiResponse,
} from '../../../core/services/event.service';

import { AuthService } from '../../../core/services/auth.service';
import { ReservationService } from '../../../core/services/reservation.service';

@Component({
  selector: 'app-event-details',
  standalone: true,
  imports: [DatePipe, CurrencyPipe],
  templateUrl: './event-details.component.html',
  styleUrl: './event-details.component.scss',
})
export class EventDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private eventService = inject(EventService);
  private authService = inject(AuthService);
  private reservationService = inject(ReservationService);

  selectedQuantities: Record<string, number> = {};

  event: EventApiResponse | null = null;
  venue: VenueApiResponse | null = null;
  ticketTypes: TicketTypeApiResponse[] = [];

  reservationSuccess = '';
  isLoading = true;
  isBooking = false;
  errorMessage = '';
  bookingError = '';

  getQuantity(ticketId: string): number {
    return this.selectedQuantities[ticketId] ?? 1;
  }

  increaseQuantity(ticket: TicketTypeApiResponse): void {
    const currentQuantity = this.getQuantity(ticket.id);

    if (
      currentQuantity < ticket.maxPerOrder &&
      currentQuantity < ticket.availableQuantity
    ) {
      this.selectedQuantities[ticket.id] = currentQuantity + 1;
    }
  }

  decreaseQuantity(ticketId: string): void {
    const currentQuantity = this.getQuantity(ticketId);

    if (currentQuantity > 1) {
      this.selectedQuantities[ticketId] = currentQuantity - 1;
    }
  }

  getTotalPrice(ticket: TicketTypeApiResponse): number {
    return ticket.price * this.getQuantity(ticket.id);
  }

  bookTicket(ticket: TicketTypeApiResponse): void {
    this.bookingError = '';

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url },
      });
      return;
    }

    if (this.isBooking) {
      return;
    }

    this.isBooking = true;

    this.reservationService
      .createReservation({
        ticketTypeId: ticket.id,
        quantity: this.getQuantity(ticket.id),
      })
      .subscribe({
        next: (reservation) => {
          this.isBooking = false;
          this.bookingError = '';

          this.reservationSuccess = `Your ${reservation.quantity} ticket(s) have been reserved successfully!`;

          this.router.navigate(['/checkout'], {
            state: {
              reservationId: reservation.id,
            },
          });
        },
        error: (error) => {
          this.isBooking = false;

          this.bookingError =
            error.error?.message ||
            'Unable to reserve tickets. Please try again.';

          console.error('Reservation failed:', error);
        },
      });
  }

  ngOnInit(): void {
    const eventId = this.route.snapshot.paramMap.get('id');

    if (!eventId) {
      this.errorMessage = 'Invalid event ID.';
      this.isLoading = false;
      return;
    }

    forkJoin({
      event: this.eventService.getEventById(eventId),
      ticketTypes: this.eventService.getTicketTypes(eventId),
    }).subscribe({
      next: ({ event, ticketTypes }) => {
        this.event = event;
        this.ticketTypes = ticketTypes.filter((ticket) => ticket.active);

        this.eventService.getVenueById(event.venueId).subscribe({
          next: (venue) => {
            this.venue = venue;
            this.isLoading = false;
          },
          error: () => {
            this.isLoading = false;
          },
        });
      },
      error: (error) => {
        console.error('Failed to load event details:', error);
        this.errorMessage = 'Unable to load event details.';
        this.isLoading = false;
      },
    });
  }
}
