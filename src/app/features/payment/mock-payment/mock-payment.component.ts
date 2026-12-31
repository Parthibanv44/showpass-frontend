import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import {
  PaymentService,
  PaymentResponse,
} from '../../../core/services/payment.service';

@Component({
  selector: 'app-mock-payment',
  standalone: true,
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './mock-payment.component.html',
  styleUrl: './mock-payment.component.scss',
})
export class MockPaymentComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private paymentService = inject(PaymentService);

  payment: PaymentResponse | null = null;

  isLoading = true;
  isProcessing = false;
  errorMessage = '';

  ngOnInit(): void {
    const paymentId = this.route.snapshot.paramMap.get('paymentId');

    if (!paymentId) {
      this.errorMessage = 'Invalid payment reference.';
      this.isLoading = false;
      return;
    }

    this.paymentService.getPaymentById(paymentId).subscribe({
      next: (payment) => {
        this.payment = payment;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load payment:', error);
        this.errorMessage = 'Unable to load payment details.';
        this.isLoading = false;
      },
    });
  }

  processPayment(success: boolean): void {
    if (!this.payment || this.isProcessing) {
      return;
    }

    if (this.payment.status !== 'CREATED') {
      this.errorMessage = 'This payment is no longer available.';
      return;
    }

    this.isProcessing = true;
    this.errorMessage = '';

    this.paymentService
      .processMockPayment(this.payment.paymentReference, {
        success,
        failureReason: success
          ? undefined
          : 'Customer simulated payment failure',
      })
      .subscribe({
        next: (response) => {
          this.payment = response;
          this.isProcessing = false;

          if (response.status === 'SUCCESS') {
            console.log('Payment successful:', response);

            this.router.navigate(['/booking-confirmation', response.orderId]);
          } else if (response.status === 'FAILED') {
            this.errorMessage =
              response.failureReason || 'Payment failed. Please try again.';
          }
        },
        error: (error) => {
          this.isProcessing = false;
          this.errorMessage =
            error.error?.message || 'Unable to process payment.';
          console.error('Payment processing failed:', error);
        },
      });
  }
}
