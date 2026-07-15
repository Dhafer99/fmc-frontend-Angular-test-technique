import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ClientApi } from '../../core/services/client-api';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatCardModule, MatFormFieldModule,
    MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSnackBarModule],
  templateUrl: './client-form-page.html',
  styleUrl: './client-form-page.scss'
})
export class ClientFormPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ClientApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly clientId = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly isEdit = this.clientId !== null;
  readonly loading = signal(this.isEdit);
  readonly saving = signal(false);
  readonly form = this.fb.nonNullable.group({
    nom: ['', [Validators.required, Validators.maxLength(100)]],
    prenomOuRaisonSociale: ['', [Validators.required, Validators.maxLength(200)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    telephone: ['', [Validators.required, Validators.pattern(/^[0-9+\s.\-]{6,30}$/)]],
    adresse: ['', [Validators.required, Validators.maxLength(300)]]
  });

  constructor() {
    if (this.clientId !== null) {
      this.api.get(this.clientId).pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef)
      ).subscribe(client => this.form.patchValue(client));
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const request$ = this.isEdit
      ? this.api.update(this.clientId!, this.form.getRawValue())
      : this.api.create(this.form.getRawValue());
    request$.pipe(
      finalize(() => this.saving.set(false)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(client => {
      this.snackBar.open(this.isEdit ? 'Client modifié.' : 'Client créé.', 'Fermer', { duration: 3000 });
      this.router.navigate(['/clients', client.id]);
    });
  }
}
