import { Routes } from '@angular/router';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./products-page').then(m => m.ProductsPage)
  },
  {
    path: 'new',
    loadComponent: () => import('./product-form-page').then(m => m.ProductFormPage)
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./product-form-page').then(m => m.ProductFormPage)
  },
  {
    path: ':id',
    loadComponent: () => import('./product-detail-page').then(m => m.ProductDetailPage)
  }
];
