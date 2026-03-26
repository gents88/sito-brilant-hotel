import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'hotel',
    loadComponent: () =>
      import('./pages/hotel/hotel.component').then((m) => m.HotelComponent),
  },
  {
    path: 'hotel/:id',
    loadComponent: () =>
      import('./pages/hotel/room-detail/room-detail.component').then(
        (m) => m.RoomDetailComponent,
      ),
  },
  {
    path: 'ristorante',
    loadComponent: () =>
      import('./pages/restaurant/restaurant.component').then((m) => m.RestaurantComponent),
  },
  {
    path: 'prenota',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/booking/booking.component').then((m) => m.BookingComponent),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/auth/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'auth/callback',
    loadComponent: () =>
      import('./pages/auth/oauth-callback/oauth-callback.component').then(
        (m) => m.OAuthCallbackComponent,
      ),
  },
  {
    path: 'payments/card',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/booking/card-payment/card-payment.component').then(
        (m) => m.CardPaymentComponent,
      ),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/admin/admin.component').then((m) => m.AdminComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/admin/analytics/analytics.component').then(
            (m) => m.AdminAnalyticsComponent,
          ),
      },
      {
        path: 'rooms',
        loadComponent: () =>
          import('./pages/admin/rooms-management/rooms-management.component').then(
            (m) => m.RoomsManagementComponent,
          ),
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('./pages/admin/bookings-management/bookings-management.component').then(
            (m) => m.BookingsManagementComponent,
          ),
      },
      {
        path: 'reservations',
        loadComponent: () =>
          import('./pages/admin/restaurant-management/restaurant-management.component').then(
            (m) => m.RestaurantManagementComponent,
          ),
      },
      {
        path: 'menu',
        loadComponent: () =>
          import('./pages/admin/menu-management/menu-management.component').then(
            (m) => m.MenuManagementComponent,
          ),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('./pages/admin/payments-management/payments-management.component').then(
            (m) => m.PaymentsManagementComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
