import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'clients' },
  { path: 'clients', canActivate: [authGuard], loadComponent: () => import('./features/clients/clients-page').then(m => m.ClientsPage) },
  { path: 'products', canActivate: [authGuard], loadComponent: () => import('./features/products/products-page').then(m => m.ProductsPage) },
  { path: 'orders', canActivate: [authGuard], loadComponent: () => import('./features/orders/orders-page').then(m => m.OrdersPage) },
  { path: 'login', loadComponent: () => import('./features/auth/login-page').then(m => m.LoginPage) },
  { path: '**', redirectTo: 'clients' }
];
