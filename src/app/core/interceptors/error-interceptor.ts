import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { ProblemDetails } from '../models/problem-details';
import { AuthService } from '../services/auth-service';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);
  const auth = inject(AuthService);
  const router = inject(Router);
  return next(req).pipe(catchError((error: HttpErrorResponse) => {
    if (error.status === 401 && !req.url.includes('/auth/login')) {
      auth.logout(router.url);
    } else if (error.status !== 401) {
      const problem = error.error as ProblemDetails | undefined;
      const firstFieldError = Object.values(problem?.errors ?? {})[0]?.[0];
      const message = firstFieldError ?? problem?.detail ?? problem?.title ?? 'Une erreur est survenue';
      snackBar.open(message, 'Fermer', { duration: 4000 });
    }
    return throwError(() => error);
  }));
};
