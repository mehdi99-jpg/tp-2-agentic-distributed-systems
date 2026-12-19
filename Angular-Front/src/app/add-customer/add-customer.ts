import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { email, form, FormField, minLength, required } from '@angular/forms/signals';
import { Customer } from '../model/customer.model';

interface AddCustomerModel {
  name: string;
  email: string;
}

@Component({
  selector: 'app-add-customer',
  imports: [FormField, RouterLink],
  templateUrl: './add-customer.html',
  styleUrl: './add-customer.css',
})
export class AddCustomer {
  private http = inject(HttpClient);
  private router = inject(Router);

  customer = signal<AddCustomerModel>({ name: '', email: '' });
  errorMessage = signal<string | null>(null);

  customerForm = form(this.customer, (path) => {
    required(path.name, { message: 'Name is required' });
    minLength(path.name, 2, { message: 'Name must have at least 2 characters' });
    required(path.email, { message: 'Email is required' });
    email(path.email, { message: 'Please enter a valid email address' });
  });

  onSubmit(event: Event) {
    event.preventDefault();
    if (this.customerForm().valid()) {
      this.errorMessage.set(null);
      const payload: Customer = this.customerForm().value();
      this.http
        .post<Customer>('http://localhost:9999/CUSTOMER-SERVICE/api/customers', payload)
        .subscribe({
          next: () => {
            this.router.navigateByUrl('/customers');
          },
          error: (err) => {
            this.errorMessage.set(err?.message || 'Failed to create customer.');
          },
        });
    }
  }
}
