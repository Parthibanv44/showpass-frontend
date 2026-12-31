import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TicketResponse {
  id: string;
  ticketNumber: string;
  qrToken: string;
  orderId: string;
  userId: string;
  eventId: string;
  ticketTypeId: string;
  status: 'ISSUED' | 'CHECKED_IN' | 'CANCELLED';
  createdAt: string;
  checkedInAt: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class TicketService {
  private http = inject(HttpClient);
  private readonly apiUrl = '/api/v1/tickets';

  getMyTickets(): Observable<TicketResponse[]> {
    return this.http.get<TicketResponse[]>(`${this.apiUrl}/my`);
  }
}
