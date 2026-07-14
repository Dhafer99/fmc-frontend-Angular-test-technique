import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'clients' },
  { path: 'clients', loadComponent: () => import('./features/clients/clients-page').then(m => m.ClientsPage) },
  { path: 'products', loadComponent: () => import('./features/products/products-page').then(m => m.ProductsPage) },
  { path: 'orders', loadComponent: () => import('./features/orders/orders-page').then(m => m.OrdersPage) },
  { path: 'login', loadComponent: () => import('./features/auth/login-page').then(m => m.LoginPage) },
  { path: '**', redirectTo: 'clients' }
];
