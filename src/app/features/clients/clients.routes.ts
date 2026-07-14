import { Routes } from '@angular/router';

export const CLIENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./clients-page').then(m => m.ClientsPage)
  },
  {
    path: 'new',
    loadComponent: () => import('./client-form-page').then(m => m.ClientFormPage)
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./client-form-page').then(m => m.ClientFormPage)
  },
  {
    path: ':id',
    loadComponent: () => import('./client-detail-page').then(m => m.ClientDetailPage)
  }
];
