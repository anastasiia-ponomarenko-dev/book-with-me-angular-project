import { IRental } from './rental.model'
import { RentalService } from './rental.service'

import { inject } from '@angular/core'
import { ResolveFn } from '@angular/router'

export const rentalResolver: ResolveFn<IRental | undefined> = (route) => {
  const rentalService = inject(RentalService)

  const id = Number(route.paramMap.get('rentalId'))

  return rentalService.getRental(id)
}
