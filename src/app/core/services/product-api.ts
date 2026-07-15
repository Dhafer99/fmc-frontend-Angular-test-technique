import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateProduct, Product, UpdateProduct } from '../models/product';

@Injectable({ providedIn: 'root' })
export class ProductApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/products`;

  list(search?: string): Observable<Product[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<Product[]>(this.url, { params });
  }
  get(id: number): Observable<Product> { return this.http.get<Product>(`${this.url}/${id}`); }
  create(payload: CreateProduct): Observable<Product> { return this.http.post<Product>(this.url, payload); }
  update(id: number, payload: UpdateProduct): Observable<Product> { return this.http.put<Product>(`${this.url}/${id}`, payload); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
