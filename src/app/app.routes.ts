import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', canActivate: [authGuard], loadComponent: () => import('./features/dashboard/dashboard-page').then(m => m.DashboardPage) },
  { path: 'clients', canActivate: [authGuard], loadChildren: () => import('./features/clients/clients.routes').then(m => m.CLIENTS_ROUTES) },
  { path: 'products', canActivate: [authGuard], loadChildren: () => import('./features/products/products.routes').then(m => m.PRODUCTS_ROUTES) },
  { path: 'orders', canActivate: [authGuard], loadChildren: () => import('./features/orders/orders.routes').then(m => m.ORDERS_ROUTES) },
  { path: 'taxes', canActivate: [authGuard], loadComponent: () => import('./features/taxes/taxes-page').then(m => m.TaxesPage) },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./features/auth/login-page').then(m => m.LoginPage) },
  { path: '**', redirectTo: 'dashboard' }
];
