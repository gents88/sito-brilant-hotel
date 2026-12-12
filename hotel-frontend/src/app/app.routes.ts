import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'Hotel e ristorante a Scutari',
    data: { description: 'Hotel Brilant a Scutari, Albania: camere, ristorante e prenotazioni online.' },
    loadComponent: () =>
      import('./pages/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'hotel',
    title: 'Camere',
    data: { description: 'Scopri le camere dell\'Hotel Brilant e prenota il tuo soggiorno online.' },
    loadComponent: () =>
      import('./pages/hotel/hotel.component').then((m) => m.HotelComponent),
  },
  {
    path: 'hotel/:id',
    title: 'Dettaglio camera',
    data: { description: 'Dettagli, servizi e disponibilità della camera.' },
    loadComponent: () =>
      import('./pages/hotel/room-detail/room-detail.component').then(
        (m) => m.RoomDetailComponent,
      ),
  },
  {
    path: 'ristorante',
    title: 'Ristorante',
    data: { description: 'Il menu e le prenotazioni del ristorante dell\'Hotel Brilant.' },
    loadComponent: () =>
      import('./pages/restaurant/restaurant.component').then((m) => m.RestaurantComponent),
  },
  {
    path: 'prenota',
    title: 'Prenota',
    data: { noindex: true },
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/booking/booking.component').then((m) => m.BookingComponent),
  },
  {
    path: 'login',
    title: 'Accedi',
    data: { noindex: true },
    loadComponent: () =>
      import('./pages/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    title: 'Registrati',
    data: { noindex: true },
    loadComponent: () =>
      import('./pages/auth/register/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'auth/callback',
    title: 'Accesso in corso',
    data: { noindex: true },
    loadComponent: () =>
      import('./pages/auth/oauth-callback/oauth-callback.component').then(
        (m) => m.OAuthCallbackComponent,
      ),
  },
  {
    path: 'payments/card',
    title: 'Pagamento con carta',
    data: { noindex: true },
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/booking/card-payment/card-payment.component').then(
        (m) => m.CardPaymentComponent,
      ),
  },
  {
    path: 'admin',
    title: 'Area amministrazione',
    data: { noindex: true },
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
        title: 'Dashboard',
        loadComponent: () =>
          import('./pages/admin/analytics/analytics.component').then(
            (m) => m.AdminAnalyticsComponent,
          ),
      },
      {
        path: 'rooms',
        title: 'Gestione camere',
        loadComponent: () =>
          import('./pages/admin/rooms-management/rooms-management.component').then(
            (m) => m.RoomsManagementComponent,
          ),
      },
      {
        path: 'bookings',
        title: 'Gestione prenotazioni',
        loadComponent: () =>
          import('./pages/admin/bookings-management/bookings-management.component').then(
            (m) => m.BookingsManagementComponent,
          ),
      },
      {
        path: 'reservations',
        title: 'Gestione prenotazioni ristorante',
        loadComponent: () =>
          import('./pages/admin/restaurant-management/restaurant-management.component').then(
            (m) => m.RestaurantManagementComponent,
          ),
      },
      {
        path: 'menu',
        title: 'Gestione menu',
        loadComponent: () =>
          import('./pages/admin/menu-management/menu-management.component').then(
            (m) => m.MenuManagementComponent,
          ),
      },
      {
        path: 'payments',
        title: 'Gestione pagamenti',
        loadComponent: () =>
          import('./pages/admin/payments-management/payments-management.component').then(
            (m) => m.PaymentsManagementComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
