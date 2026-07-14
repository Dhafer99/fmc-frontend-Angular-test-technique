import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'clients' },
  { path: 'clients', canActivate: [authGuard], loadChildren: () => import('./features/clients/clients.routes').then(m => m.CLIENTS_ROUTES) },
  { path: 'products', canActivate: [authGuard], loadChildren: () => import('./features/products/products.routes').then(m => m.PRODUCTS_ROUTES) },
  { path: 'orders', canActivate: [authGuard], loadChildren: () => import('./features/orders/orders.routes').then(m => m.ORDERS_ROUTES) },
  { path: 'login', loadComponent: () => import('./features/auth/login-page').then(m => m.LoginPage) },
  { path: '**', redirectTo: 'clients' }
];
