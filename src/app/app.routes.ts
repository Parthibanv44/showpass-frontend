import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./features/home/home-page/home-page.component').then(
        (m) => m.HomePageComponent,
      ),
  },
  {
    path: 'events/:id',
    loadComponent: () =>
      import('./features/events/event-details/event-details.component').then(
        (m) => m.EventDetailsComponent,
      ),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (m) => m.LoginComponent,
      ),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then(
        (m) => m.RegisterComponent,
      ),
  },

  {
    path: 'checkout',
    loadComponent: () =>
      import('./features/checkout/checkout-page/checkout-page.component').then(
        (m) => m.CheckoutPageComponent,
      ),
  },
  {
    path: 'payment/:paymentId',
    loadComponent: () =>
      import('./features/payment/mock-payment/mock-payment.component').then(
        (m) => m.MockPaymentComponent,
      ),
  },
  {
    path: 'booking-confirmation/:orderId',
    loadComponent: () =>
      import('./features/booking/booking-confirmation/booking-confirmation.component').then(
        (m) => m.BookingConfirmationComponent,
      ),
  },
  {
    path: 'my-tickets',
    loadComponent: () =>
      import('./features/booking/my-tickets/my-tickets.component').then(
        (m) => m.MyTicketsComponent,
      ),
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];
