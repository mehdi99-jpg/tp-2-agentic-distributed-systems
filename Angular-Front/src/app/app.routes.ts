import { Routes } from '@angular/router';
import { Accounts } from './accounts/accounts';
import { BotUi } from './bot-ui/bot-ui';
import { AddAccount } from './add-account/add-account';
import { Customers } from './customers/customers';

export const routes: Routes = [
  { path: 'customers', component: Customers },
  { path: 'accounts', component: Accounts },
  { path: 'add-account', component: AddAccount },
  { path: 'bot', component: BotUi },
];
