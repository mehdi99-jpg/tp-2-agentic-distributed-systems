import { Routes } from '@angular/router';
import { Accounts } from './accounts/accounts';
import { BotUi } from './bot-ui/bot-ui';
import { AddAccount } from './add-account/add-account';
import { Customers } from './customers/customers';
import { AddCustomer } from './add-customer/add-customer';

export const routes: Routes = [
  { path: '', redirectTo: 'accounts', pathMatch: 'full' },
  { path: 'customers', component: Customers },
  { path: 'add-customer', component: AddCustomer },
  { path: 'accounts', component: Accounts },
  { path: 'add-account', component: AddAccount },
  { path: 'bot', component: BotUi },
];
