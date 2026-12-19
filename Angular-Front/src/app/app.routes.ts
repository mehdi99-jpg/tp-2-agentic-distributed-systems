import { Routes } from '@angular/router';
import { Accounts } from './accounts/accounts';
import { BotUi } from './bot-ui/bot-ui';
import { AddAccount } from './add-account/add-account';

export const routes: Routes = [
  { path: 'accounts', component: Accounts },
  { path: 'add-account', component: AddAccount },
  { path: 'bot', component: BotUi },
];
