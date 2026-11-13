import { NgbModal, NgbModalModule, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import moment from 'moment'

import { UserService } from '../../../auth/shared/auth.service'
import { BOOKING_DATE_FORMAT, Booking, CreateBooking } from '../../../booking/shared/booking.model'
import { BookingService } from '../../../common/service/booking.service'
import { HelperService } from '../../../common/service/helper.service'
import { IRental } from '../../shared/rental.model'

import { HttpErrorResponse } from '@angular/common/http'
import { ChangeDetectorRef, Component, Input, OnInit, TemplateRef, inject } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatNativeDateModule } from '@angular/material/core'
import { MatCalendarCellClassFunction, MatDatepickerModule } from '@angular/material/datepicker'
import { MatFormFieldModule } from '@angular/material/form-field'
import { MatInputModule } from '@angular/material/input'
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar'
import { RouterLink } from '@angular/router'

@Component({
  imports: [
    ReactiveFormsModule,
    MatDatepickerModule,
    MatInputModule,
    MatFormFieldModule,
    MatNativeDateModule,
    NgbModalModule,
    MatSnackBarModule,
    RouterLink,
  ],
  selector: 'app-rental-detail-booking',
  styleUrl: './rental-detail-booking.scss',
  templateUrl: './rental-detail-booking.html',
})
export class RentalDetailBooking implements OnInit {
  @Input() rental!: IRental
  @Input() bookings: Booking[] = []

  bookingForm = new FormGroup({
    startDate: new FormControl<Date | null>(null, Validators.required),
    endDate: new FormControl<Date | null>(null, Validators.required),
    guests: new FormControl<number>(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
  })

  newBooking: CreateBooking = {
    startAt: '',
    endAt: '',
    guests: 0,
    totalPrice: 0,
    days: 0,
    rental: '',
  }
  bookingError = ''
  bookedOutDates: string[] = []
  myBookedOutDates: string[] = []

  private helper = inject(HelperService)
  private modalService = inject(NgbModal)
  private bookingService = inject(BookingService)
  protected auth = inject(UserService)
  private snackBar = inject(MatSnackBar)
  private cdr = inject(ChangeDetectorRef)

  ngOnInit(): void {
    this.getBookedOutDates()
    this.bookingForm.controls.guests.addValidators(Validators.max(this.rental.guests))

    this.bookingForm.controls.guests.updateValueAndValidity()
  }

  private checkForInvalidDates(date: Date): boolean {
    const formattedDate = this.helper.formatBookingDate(date)

    return this.bookedOutDates.includes(formattedDate) || moment(date).isBefore(moment(), 'day')
  }

  private getBookedOutDates(): void {
    this.bookedOutDates = []
    this.myBookedOutDates = []

    const currentUserId = this.auth.getUserId()

    if (!this.bookings || this.bookings.length === 0) {
      return
    }

    this.bookings.forEach((booking: Booking) => {
      const dateRange = this.helper.getBookingRangeOfDates(booking.startAt, booking.endAt)

      this.bookedOutDates.push(...dateRange)

      if (booking.user === currentUserId) {
        this.myBookedOutDates.push(...dateRange)
      }
    })
  }

  dateFilter = (date: Date | null): boolean => {
    if (!date) {
      return false
    }

    return !this.checkForInvalidDates(date)
  }

  dateClass: MatCalendarCellClassFunction<Date> = (date) => {
    const formattedDate = moment(date).format(BOOKING_DATE_FORMAT)

    if (this.myBookedOutDates.includes(formattedDate)) {
      return 'my-booked-date'
    }

    if (this.bookedOutDates.includes(formattedDate)) {
      return 'booked-date'
    }

    return ''
  }

  onBooking(content: TemplateRef<unknown>): void {
    const value = this.bookingForm.getRawValue()

    this.bookingError = ''

    if (!value.startDate || !value.endDate) {
      this.bookingError = 'Choose dates of your booking!'

      return
    }

    if (!this.rental?._id) {
      this.bookingError = 'Cannot find rental by id!'

      return
    }

    const days = moment(value.endDate).diff(moment(value.startDate), 'days')

    if (days <= 0) {
      this.bookingError = 'Start date must be earlier then End date! '

      return
    }

    const guests = value.guests

    if (!Number.isInteger(guests) || guests < 1) {
      this.bookingError = 'Number of guests must be at least 1!'

      return
    }

    if (guests > this.rental.guests) {
      this.bookingError = `Maximum ${this.rental.guests} guests allowed!`

      return
    }

    this.newBooking.startAt = this.helper.formatBookingDate(value.startDate)

    this.newBooking.endAt = this.helper.formatBookingDate(value.endDate)

    this.newBooking.guests = guests
    this.newBooking.days = days
    this.newBooking.totalPrice = days * this.rental.dailyRate
    this.newBooking.rental = this.rental._id

    this.modalService.open(content)
  }
  confirmBooking(modal: NgbModalRef): void {
    this.bookingService.createBooking(this.newBooking).subscribe({
      next: () => {
        modal.close()

        const newDates = this.helper.getBookingRangeOfDates(this.newBooking.startAt, this.newBooking.endAt)

        this.bookedOutDates.push(...newDates)
        this.myBookedOutDates.push(...newDates)

        modal.close()
        this.bookingForm.reset({
          startDate: null,
          endDate: null,
          guests: 1,
        })

        this.bookingError = ''
        this.newBooking = {
          startAt: '',
          endAt: '',
          guests: 1,
          totalPrice: 0,
          days: 0,
          rental: this.rental._id ?? '',
        }

        this.snackBar.open('Booking succesfully created! Check your profile to see your bookings!', 'Close', {
          duration: 5000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['booking-succes-snackbar'],
        })
      },

      error: (error: HttpErrorResponse) => {
        this.bookingError = error.error?.errors?.[0]?.detail ?? 'An error occurred while creating the booking.'

        modal.close()

        this.snackBar.open(this.bookingError, 'Close', {
          duration: 5000,
          horizontalPosition: 'right',
          verticalPosition: 'top',
          panelClass: ['booking-error-snackbar'],
        })

        this.cdr.detectChanges()
      },
    })
  }
}
