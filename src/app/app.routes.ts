import { Login } from './auth/login/login'
import { Register } from './auth/register/register'
import { AuthGuard } from './auth/shared/auth.guard'
import { UserInformation } from './common/user-information/user-information'
import { Rental } from './rental/rental'
import { RentalDetail } from './rental/rental-detail/rental-detail'
import { RentalList } from './rental/rental-list/rental-list'
import { rentalResolver } from './rental/shared/rental-detail.resolver'

import { Routes } from '@angular/router'

export const routes: Routes = [
  { path: '', redirectTo: '/rentals', pathMatch: 'full' },
  {
    path: 'rentals',
    component: Rental,
    children: [
      {
        path: '',
        component: RentalList,
      },
      {
        path: ':rentalId',
        component: RentalDetail,
        resolve: {
          rental: rentalResolver,
        },
        canActivate: [AuthGuard],
      },
    ],
  },
  { path: 'auth', component: Login, canActivate: [AuthGuard] },
  { path: 'register', component: Register, canActivate: [AuthGuard] },
  { path: 'user-info', component: UserInformation, canActivate: [AuthGuard] },
]
