import { Component, inject, signal } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { form, FormField, min, required } from '@angular/forms/signals';
import { catchError, Observable, of } from 'rxjs';
import { Account } from '../model/account.model';
import { Customer } from '../model/customer.model';

interface AddAccountModel {
  balance: number;
  type: string;
  customerId: string;
}

@Component({
  selector: 'app-add-account',
  imports: [FormField, RouterLink, AsyncPipe],
  templateUrl: './add-account.html',
  styleUrl: './add-account.css',
})
export class AddAccount {
  private http = inject(HttpClient);
  private router = inject(Router);

  customers$: Observable<Customer[]> = this.http
    .get<Customer[]>('http://localhost:9999/CUSTOMER-SERVICE/api/customers')
    .pipe(catchError(() => of([])));

  account = signal<AddAccountModel>({ balance: 0, type: '', customerId: '' });
  errorMessage = signal<string | null>(null);

  accountForm = form(this.account, (path) => {
    min(path.balance, 1000, { message: 'Balance should be greater than 1000' });
    required(path.type, { message: 'Type is Required' });
    required(path.customerId, { message: 'Customer is required' });
  });

  onSubmit(event: Event) {
    event.preventDefault();
    if (this.accountForm().valid()) {
      this.errorMessage.set(null);
      const raw = this.accountForm().value();
      const payload: Account = {
        balance: raw.balance,
        type: raw.type,
        customerId: Number(raw.customerId),
      };
      this.http
        .post<Account>('http://localhost:9999/EBANK-SERVICE/api/accounts', payload)
        .subscribe({
          next: (resp) => {
            console.log(resp);
            this.router.navigateByUrl('/accounts');
          },
          error: (err) => {
            this.errorMessage.set(err?.message || 'Failed to create bank account.');
          },
        });
    }
  }
}
