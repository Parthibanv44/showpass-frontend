
import { Component, Input } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  EventApiResponse,
  VenueApiResponse
} from '../../../core/services/event.service';

type EventWithDetails = EventApiResponse & {
  venue: VenueApiResponse | null;
  startingPrice: number | null;
};

@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [DatePipe, CurrencyPipe, RouterLink],
  templateUrl: './event-card.component.html',
  styleUrl: './event-card.component.scss'
})
export class EventCardComponent {
  @Input({ required: true }) event!: EventWithDetails;
  
}
