import { RentalListItem } from '../rental-list-item/rental-list-item'
import { RentalService } from '../shared/rental.service'

import { Component, inject } from '@angular/core'
import { toSignal } from '@angular/core/rxjs-interop'

@Component({
  imports: [RentalListItem],
  selector: 'app-rental-list',
  styleUrl: './rental-list.scss',
  templateUrl: './rental-list.html',
})
export class RentalList {
  private rentalService = inject(RentalService)

  rentals = toSignal(this.rentalService.getRentals(), {
    initialValue: [],
  })
}
