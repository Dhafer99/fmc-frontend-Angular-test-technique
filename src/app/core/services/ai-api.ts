import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AiAssistantResponse } from '../models/ai';

@Injectable({ providedIn: 'root' })
export class AiApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/ai`;

  ask(message: string): Observable<AiAssistantResponse> {
    return this.http.post<AiAssistantResponse>(`${this.url}/assistant`, { message });
  }
}
