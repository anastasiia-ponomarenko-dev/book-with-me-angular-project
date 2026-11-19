import { NgbModal } from '@ng-bootstrap/ng-bootstrap'

import { Booking } from '../../../booking/shared/booking.model'

import { CurrencyPipe, DatePipe } from '@angular/common'
import { Component, inject, input } from '@angular/core'

@Component({
  imports: [CurrencyPipe, DatePipe],
  selector: 'app-manage-rentals-booking',
  styleUrl: './manage-rentals-booking.scss',
  templateUrl: './manage-rentals-booking.html',
})
export class ManageRentalsBooking {
  bookings = input<Booking[]>([])
  modalService = inject(NgbModal)
}
