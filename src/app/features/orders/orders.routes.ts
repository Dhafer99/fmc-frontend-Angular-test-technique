import { Routes } from '@angular/router';

export const ORDERS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./orders-page').then(m => m.OrdersPage) },
  { path: 'new', loadComponent: () => import('./order-form-page').then(m => m.OrderFormPage) },
  { path: ':id/edit', loadComponent: () => import('./order-form-page').then(m => m.OrderFormPage) },
  { path: ':id', loadComponent: () => import('./order-detail-page').then(m => m.OrderDetailPage) }
];
