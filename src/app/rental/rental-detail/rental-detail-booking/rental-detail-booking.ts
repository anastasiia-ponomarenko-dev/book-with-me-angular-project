/* eslint-disable no-console */
import { IRental } from '../../shared/rental.model'

import { Component, Input } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { MatNativeDateModule } from '@angular/material/core'
import { MatDatepickerModule } from '@angular/material/datepicker'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatInputModule } from '@angular/material/input'

@Component({
  imports: [ReactiveFormsModule, MatDatepickerModule, MatInputModule, MatFormFieldModule, MatNativeDateModule],
  selector: 'app-rental-detail-booking',
  styleUrl: './rental-detail-booking.scss',
  templateUrl: './rental-detail-booking.html',
})
export class RentalDetailBooking {
  @Input() rental!: IRental
  bookingForm = new FormGroup({
    startDate: new FormControl<Date | null>(null),
    endDate: new FormControl<Date | null>(null),
    guests: new FormControl(1),
  })

  onBooking(): void {
    console.log(this.bookingForm.value)
  }
}
