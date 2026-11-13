import { Login } from './auth/login/login'
import { Register } from './auth/register/register'
import { AuthGuard } from './auth/shared/auth.guard'
import { UserInformation } from './common/user-information/user-information'
import { Manage } from './manage/manage'
import { ManageBooking } from './manage/manage-booking/manage-booking'
import { ManageRentals } from './manage/manage-rentals/manage-rentals'
import { Rental } from './rental/rental'
import { RentalCreate } from './rental/rental-create/rental-create'
import { RentalDetail } from './rental/rental-detail/rental-detail'
import { RentalEdit } from './rental/rental-edit/rental-edit'
import { RentalList } from './rental/rental-list/rental-list'
import { RentalSearch } from './rental/rental-search/rental-search'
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
      { path: 'new', component: RentalCreate, canActivate: [AuthGuard] },
      { path: ':city/homes', component: RentalSearch },
      {
        path: ':rentalId/edit',
        component: RentalEdit,
        canActivate: [AuthGuard],
      },
      {
        path: ':rentalId',
        component: RentalDetail,
        resolve: {
          rental: rentalResolver,
        },
      },
    ],
  },
  { path: 'auth', component: Login, canActivate: [AuthGuard] },
  { path: 'register', component: Register, canActivate: [AuthGuard] },
  { path: 'user-info', component: UserInformation, canActivate: [AuthGuard] },
  {
    path: 'manage',
    component: Manage,
    children: [
      { path: 'rentals', component: ManageRentals, canActivate: [AuthGuard] },
      { path: 'bookings', component: ManageBooking, canActivate: [AuthGuard] },
    ],
  },
]
