import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { form, FormField, min, minLength, required } from '@angular/forms/signals';
import { Account } from '../model/account.model';

interface AddAccountModel {
  balance: number;
  type: string;
  customerId: number;
}

@Component({
  selector: 'app-add-account',
  imports: [FormField, RouterLink],
  templateUrl: './add-account.html',
  styleUrl: './add-account.css',
})
export class AddAccount {
  private http = inject(HttpClient);
  private router = inject(Router);

  account = signal<AddAccountModel>({ balance: 0, type: '', customerId: 1 });
  errorMessage = signal<string | null>(null);

  accountForm = form(this.account, (path) => {
    min(path.balance, 1000, { message: 'Balance should be greater than 1000' });
    required(path.type, { message: 'Type is Required' });
    minLength(path.type, 4, { message: 'Type must have at least 4 characters' });
    min(path.customerId, 1, { message: 'Customer ID must be at least 1' });
  });

  onSubmit(event: Event) {
    event.preventDefault();
    if (this.accountForm().valid()) {
      this.errorMessage.set(null);
      const payload: Account = this.accountForm().value();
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
