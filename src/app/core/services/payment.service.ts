import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PaymentRequest {
  orderId: string;
}

export interface MockPaymentRequest {
  success: boolean;
  failureReason?: string;
}

export interface PaymentResponse {
  id: string;
  orderId: string;
  paymentReference: string;
  gateway: string;
  amount: number;
  currency: string;
  status:
    | 'CREATED'
    | 'SETTLEMENT_PENDING'
    | 'SUCCESS'
    | 'FAILED'
    | 'EXPIRED'
    | 'FAILURE_PENDING'
    | 'EXPIRY_PENDING';
  gatewayTransactionId: string | null;
  checkoutUrl: string | null;
  expiresAt: string;
  createdAt: string;
  failureReason: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private http = inject(HttpClient);

  private readonly apiUrl = '/api/v1/payments';

  initiatePayment(request: PaymentRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(this.apiUrl, request);
  }

  getPaymentById(paymentId: string): Observable<PaymentResponse> {
    return this.http.get<PaymentResponse>(`${this.apiUrl}/${paymentId}`);
  }

  getPaymentByReference(paymentReference: string): Observable<PaymentResponse> {
    return this.http.get<PaymentResponse>(
      `${this.apiUrl}/reference/${paymentReference}`,
    );
  }

  processMockPayment(
    paymentReference: string,
    request: MockPaymentRequest,
  ): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(
      `${this.apiUrl}/${paymentReference}/mock`,
      request,
    );
  }
}
