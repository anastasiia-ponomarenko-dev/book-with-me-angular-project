import { NgbModal, NgbModalModule, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import { NgPipesModule } from 'ngx-pipes'
import { finalize } from 'rxjs'

import { Booking } from '../../booking/shared/booking.model'
import { BookingService } from '../../common/service/booking.service'
import { Payment } from '../../payment/payment'

import { CurrencyPipe, DatePipe } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { Component, OnInit, TemplateRef, inject, signal } from '@angular/core'
import { MatSnackBar } from '@angular/material/snack-bar'
import { RouterLink } from '@angular/router'

@Component({
  imports: [RouterLink, DatePipe, NgPipesModule, NgbModalModule, Payment, CurrencyPipe],
  selector: 'app-manage-booking',
  styleUrl: './manage-booking.scss',
  templateUrl: './manage-booking.html',
})
export class ManageBooking implements OnInit {
  private bookingService = inject(BookingService)
  private readonly modalService = inject(NgbModal)
  private readonly snackBar = inject(MatSnackBar)
  readonly isSubmitting = signal(false)
  paymentError = ''

  readonly paymentClientSecret = signal<string | null>(null)
  readonly paymentBookingId = signal<string | null>(null)

  bookings = signal<Booking[]>([])
  loading = signal(true)
  error = signal('')
  ownerBookings = signal<Booking[]>([])
  ownerLoading = signal(true)
  ownerError = signal('')
  processingBookingId = signal<string | null>(null)

  loadOwnerBookings(): void {
    this.ownerLoading.set(true)
    this.ownerError.set('')

    this.bookingService
      .getOwnerBookings()
      .pipe(finalize(() => this.ownerLoading.set(false)))
      .subscribe({
        next: (bookings) => this.ownerBookings.set(bookings),
        error: () => this.ownerError.set('Failed to load rental bookings'),
      })
  }

  confirmOwnerBooking(bookingId: string): void {
    if (this.processingBookingId()) {
      return
    }

    this.processingBookingId.set(bookingId)

    this.bookingService
      .confirmBooking(bookingId)
      .pipe(finalize(() => this.processingBookingId.set(null)))
      .subscribe({
        next: () => {
          this.loadOwnerBookings()
          this.snackBar.open('Booking confirmed!', 'Close', {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['booking-succes-snackbar'],
          })
        },
        error: (error: HttpErrorResponse) => {
          this.snackBar.open(error.error?.errors?.[0]?.detail ?? 'Failed to confirm booking', 'Close', {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['booking-error-snackbar'],
          })
        },
      })
  }

  declineOwnerBooking(bookingId: string): void {
    if (this.processingBookingId()) {
      return
    }

    this.processingBookingId.set(bookingId)

    this.bookingService
      .declineBooking(bookingId)
      .pipe(finalize(() => this.processingBookingId.set(null)))
      .subscribe({
        next: () => {
          this.loadOwnerBookings()
          this.snackBar.open('Refund requested.', 'Close', {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['booking-succes-snackbar'],
          })
        },
        error: (error: HttpErrorResponse) => {
          this.loadOwnerBookings()
          this.snackBar.open(error.error?.errors?.[0]?.detail ?? 'Failed to decline booking', 'Close', {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['booking-error-snackbar'],
          })
        },
      })
  }

  openPayment(bookingId: string, content: TemplateRef<unknown>): void {
    if (this.isSubmitting()) {
      return
    }

    this.isSubmitting.set(true)
    this.error.set('')

    this.bookingService
      .createPaymentIntent(bookingId)
      .pipe(finalize(() => this.isSubmitting.set(false)))
      .subscribe({
        next: ({ clientSecret }) => {
          this.paymentBookingId.set(bookingId)
          this.paymentClientSecret.set(clientSecret)

          const modal = this.modalService.open(content)

          modal.result.then(() => {
            this.paymentClientSecret.set(null)
            this.paymentBookingId.set(null)
          })
        },
        error: () => {
          this.error.set('Could not initialize payment. Please try again.')
        },
      })
  }
  onPaymentSuccess(modal: NgbModalRef): void {
    modal.close('payment-success')

    this.paymentClientSecret.set(null)
    this.paymentBookingId.set(null)

    this.bookingService.getUserBooking().subscribe({
      next: (bookings) => {
        this.bookings.set(bookings)
      },
      error: (error: HttpErrorResponse) => {
        this.paymentError = error.error?.errors?.[0]?.detail ?? 'Could not initialize payment. Please try again.'
        this.snackBar.open(this.paymentError, 'Close', {
          duration: 5000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['booking-error-snackbar'],
        })
      },
    })

    this.snackBar.open('Payment successful! Waiting for the owner to confirm your booking.', 'Close', {
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['booking-succes-snackbar'],
    })
  }

  ngOnInit(): void {
    this.bookingService.getUserBooking().subscribe({
      next: (bookings) => {
        this.bookings.set(bookings)
        this.loading.set(false)
      },
      error: () => {
        this.error.set('Failed to load your bookings')
        this.loading.set(false)
      },
    })
    this.loadOwnerBookings()
  }
}
