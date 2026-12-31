import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OnDestroy } from '@angular/core';
import { PaymentService } from '../../../core/services/payment.service';
import { HttpErrorResponse } from '@angular/common/http';

import {
  ReservationService,
  ReservationResponse,
} from '../../../core/services/reservation.service';
import {
  EventService,
  EventApiResponse,
  TicketTypeApiResponse,
} from '../../../core/services/event.service';
import {
  OrderService,
  OrderResponse,
} from '../../../core/services/order.service';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './checkout-page.component.html',
  styleUrl: './checkout-page.component.scss',
})
export class CheckoutPageComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private reservationService = inject(ReservationService);
  private eventService = inject(EventService);
  private orderService = inject(OrderService);
  private paymentService = inject(PaymentService);

  reservation: ReservationResponse | null = null;
  event: EventApiResponse | null = null;
  ticketType: TicketTypeApiResponse | null = null;

  promoCode = '';
  order: OrderResponse | null = null;

  isLoading = true;
  isCreatingOrder = false;
  errorMessage = '';

  remainingSeconds = 0;
  countdownInterval?: ReturnType<typeof setInterval>;

  get subtotal(): number {
    return this.ticketType && this.reservation
      ? this.ticketType.price * this.reservation.quantity
      : 0;
  }

  ngOnInit(): void {
    const reservationId = history.state?.reservationId as string | undefined;

    if (!reservationId) {
      this.errorMessage =
        'Reservation details are missing. Please reserve your tickets again.';
      this.isLoading = false;
      return;
    }

    this.reservationService.getReservationById(reservationId).subscribe({
      next: (reservation) => {
        this.reservation = reservation;
        this.startCountdown(reservation.expiresAt);
        if (reservation.status !== 'ACTIVE') {
          this.errorMessage =
            'This reservation is no longer active. Please reserve tickets again.';
          this.isLoading = false;
          return;
        }

        this.eventService.getEventById(reservation.eventId).subscribe({
          next: (event) => {
            this.event = event;

            this.eventService.getTicketTypes(reservation.eventId).subscribe({
              next: (ticketTypes) => {
                this.ticketType =
                  ticketTypes.find(
                    (ticket) => ticket.id === reservation.ticketTypeId,
                  ) ?? null;

                if (!this.ticketType) {
                  this.errorMessage = 'Ticket details could not be found.';
                }

                this.isLoading = false;
              },
              error: () => {
                this.errorMessage = 'Unable to load ticket details.';
                this.isLoading = false;
              },
            });
          },
          error: () => {
            this.errorMessage = 'Unable to load event details.';
            this.isLoading = false;
          },
        });
      },
      error: () => {
        this.errorMessage = 'Unable to load your reservation.';
        this.isLoading = false;
      },
    });
  }

  ngOnDestroy(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }

  get formattedTime(): string {
    const minutes = Math.floor(this.remainingSeconds / 60);
    const seconds = this.remainingSeconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  get isReservationExpired(): boolean {
    return this.remainingSeconds <= 0;
  }

  createOrder(): void {
    if (this.isReservationExpired) {
      this.errorMessage =
        'Your reservation has expired. Please reserve tickets again.';
      return;
    }

    if (!this.reservation || this.isCreatingOrder) {
      return;
    }

    this.isCreatingOrder = true;
    this.errorMessage = '';

    const request = {
      reservationId: this.reservation.id,
      ...(this.promoCode.trim() ? { promoCode: this.promoCode.trim() } : {}),
    };

    this.orderService.createOrder(request).subscribe({
      next: (order) => {
        this.order = order;

        console.log('Order created:', order);

        // Initiate payment after successful order creation
        this.paymentService
          .initiatePayment({
            orderId: order.id,
          })
          .subscribe({
            next: (payment) => {
              console.log('Payment initiated:', payment);

              this.isCreatingOrder = false;

              this.router.navigate(['/payment', payment.id]);
            },
            error: (error: HttpErrorResponse) => {
              this.isCreatingOrder = false;
              this.errorMessage =
                error.error?.message || 'Unable to create your order.';
            },
          });
      },
      error: (error: HttpErrorResponse) => {
        this.isCreatingOrder = false;
        this.errorMessage =
          error.error?.message || 'Unable to create your order.';
      },
    });
  }

  startCountdown(expiresAt: string): void {
    const expiryTime = new Date(expiresAt).getTime();

    const updateCountdown = () => {
      const remaining = Math.max(
        0,
        Math.floor((expiryTime - Date.now()) / 1000),
      );

      this.remainingSeconds = remaining;

      if (remaining === 0 && this.countdownInterval) {
        clearInterval(this.countdownInterval);
        this.errorMessage =
          'Your reservation has expired. Please reserve tickets again.';
      }
    };

    updateCountdown();

    this.countdownInterval = setInterval(updateCountdown, 1000);
  }
}
