import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { ProblemDetails } from '../models/problem-details';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);
  return next(req).pipe(catchError((error: HttpErrorResponse) => {
    if (error.status !== 401) {
      const problem = error.error as ProblemDetails | undefined;
      const detail = problem?.detail ?? Object.values(problem?.errors ?? {})[0]?.[0] ?? 'Une erreur est survenue';
      snackBar.open(detail, 'Fermer', { duration: 4000 });
    }
    return throwError(() => error);
  }));
};
