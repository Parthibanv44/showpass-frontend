
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { EventCardComponent } from '../event-card/event-card.component';

import {
  EventService,
  EventApiResponse,
  VenueApiResponse,
  TicketTypeApiResponse
} from '../../../core/services/event.service';

export interface EventWithVenue extends EventApiResponse {
  venue: VenueApiResponse | null;
  startingPrice: number | null;
}

@Component({
  selector: 'app-featured-events',
  standalone: true,
  imports: [EventCardComponent, RouterLink],
  templateUrl: './featured-events.component.html',
  styleUrl: './featured-events.component.scss'
})
export class FeaturedEventsComponent implements OnInit {

  private eventService = inject(EventService);

  events: EventWithVenue[] = [];
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.eventService.getEvents().subscribe({
      next: (response) => {

        const eventRequests = response.content.map(event =>

          forkJoin({
            venue: this.eventService.getVenueById(event.venueId).pipe(
              catchError(error => {
                console.warn(`Venue unavailable for ${event.title}`, error);
                return of(null);
              })
            ),

            ticketTypes: this.eventService.getTicketTypes(event.id).pipe(
              catchError(error => {
                console.warn(`Ticket types unavailable for ${event.title}`, error);
                return of([] as TicketTypeApiResponse[]);
              })
            )

          }).pipe(
            map(({ venue, ticketTypes }) => {

              const availablePrices = ticketTypes
                .filter(ticket =>
                  ticket.active && ticket.availableQuantity > 0
                )
                .map(ticket => ticket.price);

              const startingPrice = availablePrices.length > 0
                ? Math.min(...availablePrices)
                : null;

              return {
                ...event,
                venue,
                startingPrice
              };
            })
          )
        );

        forkJoin(eventRequests).subscribe({
          next: (eventsWithDetails) => {
            this.events = eventsWithDetails;
            this.isLoading = false;

            console.log('Events with venue and pricing:', this.events);
          },
          error: (error) => {
            console.error('Failed to load event details:', error);
            this.errorMessage = 'Unable to load event details.';
            this.isLoading = false;
          }
        });
      },

      error: (error) => {
        console.error('Failed to load events:', error);
        this.errorMessage = 'Unable to load events. Please try again later.';
        this.isLoading = false;
      }
    });
  }
}
