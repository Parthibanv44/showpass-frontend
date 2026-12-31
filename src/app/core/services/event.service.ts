import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EventApiResponse {
  id: string;
  title: string;
  description: string;
  category: string;
  organizerId: string;
  venueId: string;
  startDateTime: string;
  endDateTime: string;
  status: string;
  createdAt: string;
  venue?: VenueApiResponse | null;
}

export interface VenueApiResponse {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  capacity: number;
  ownerId: string;
  active: boolean;
}

export interface TicketTypeApiResponse {
  id: string;
  eventId: string;
  name: string;
  description: string;
  price: number;
  totalQuantity: number;
  availableQuantity: number;
  soldQuantity: number;
  maxPerOrder: number;
  active: boolean;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

@Injectable({
  providedIn: 'root',
})
export class EventService {
  private http = inject(HttpClient);

  private readonly apiUrl = '/api/v1/events';

  getEvents(): Observable<PageResponse<EventApiResponse>> {
    return this.http.get<PageResponse<EventApiResponse>>(
      `${this.apiUrl}?page=0&size=6&sortBy=createdAt&direction=desc`,
    );
  }

  getEventById(eventId: string): Observable<EventApiResponse> {
    return this.http.get<EventApiResponse>(`${this.apiUrl}/${eventId}`);
  }

  getTicketTypes(eventId: string): Observable<TicketTypeApiResponse[]> {
    return this.http.get<TicketTypeApiResponse[]>(
      `${this.apiUrl}/${eventId}/ticket-types`,
    );
  }

  getVenueById(venueId: string): Observable<VenueApiResponse> {
    return this.http.get<VenueApiResponse>(`/api/v1/venues/${venueId}`);
  }
}
