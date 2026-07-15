import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Client, CreateClient, UpdateClient } from '../models/client';

@Injectable({ providedIn: 'root' })
export class ClientApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/clients`;

  list(search?: string): Observable<Client[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<Client[]>(this.url, { params });
  }
  get(id: number): Observable<Client> { return this.http.get<Client>(`${this.url}/${id}`); }
  create(payload: CreateClient): Observable<Client> { return this.http.post<Client>(this.url, payload); }
  update(id: number, payload: UpdateClient): Observable<Client> { return this.http.put<Client>(`${this.url}/${id}`, payload); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
