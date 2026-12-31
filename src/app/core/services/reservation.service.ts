import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ReservationRequest {
  ticketTypeId: string;
  quantity: number;
}

export interface ReservationResponse {
  id: string;
  userId: string;
  eventId: string;
  ticketTypeId: string;
  quantity: number;
  status:
    | 'ACTIVE'
    | 'PROCESSING'
    | 'PAYMENT_PENDING'
    | 'CONFIRMED'
    | 'EXPIRED'
    | 'CANCELLED';
  expiresAt: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class ReservationService {
  private http = inject(HttpClient);

  private readonly apiUrl = '/api/v1/reservations';

  createReservation(
    request: ReservationRequest,
  ): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(this.apiUrl, request);
  }

  getMyReservations(): Observable<ReservationResponse[]> {
    return this.http.get<ReservationResponse[]>(`${this.apiUrl}/my`);
  }

  getReservationById(reservationId: string): Observable<ReservationResponse> {
    return this.http.get<ReservationResponse>(
      `${this.apiUrl}/${reservationId}`,
    );
  }

  cancelReservation(reservationId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${reservationId}`);
  }
}
