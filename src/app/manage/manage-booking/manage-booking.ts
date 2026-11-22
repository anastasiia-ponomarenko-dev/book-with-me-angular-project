import { NgbModal, NgbModalModule, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'
import moment from 'moment'
import { NgPipesModule } from 'ngx-pipes'
import { finalize } from 'rxjs'

import { Booking } from '../../booking/shared/booking.model'
import { BookingService } from '../../common/service/booking.service'
import { Payment } from '../../payment/payment'

import { BookingReview } from './booking-review/booking-review'

import { CurrencyPipe, DatePipe } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { Component, OnInit, TemplateRef, computed, inject, signal } from '@angular/core'
import { MatSnackBar } from '@angular/material/snack-bar'
import { RouterLink } from '@angular/router'

@Component({
  imports: [RouterLink, DatePipe, NgPipesModule, NgbModalModule, Payment, CurrencyPipe, BookingReview],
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
  readonly reviewBookingId = signal<string | null>(null)

  bookings = signal<Booking[]>([])
  loading = signal(true)
  error = signal('')
  ownerBookings = signal<Booking[]>([])
  ownerLoading = signal(true)
  ownerError = signal('')
  processingBookingId = signal<string | null>(null)
  readonly bookingFilter = signal<'active' | 'paid' | 'cancelled' | 'declined' | 'all'>('active')
  readonly ownerBookingFilter = signal<'awaiting_approval' | 'paid' | 'refund_pending' | 'cancelled' | 'all'>('awaiting_approval')

  readonly ownerCurrentPage = signal(1)
  readonly ownerPageSize = 6

  readonly filteredOwnerBookings = computed(() => {
    const filter = this.ownerBookingFilter()

    return this.ownerBookings()
      .filter((booking) => {
        if (filter === 'all') {
          return true
        }

        if (filter === 'cancelled') {
          return ['cancelled', 'declined'].includes(booking.paymentStatus)
        }

        return booking.paymentStatus === filter
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  })

  readonly ownerTotalPages = computed(() => Math.max(1, Math.ceil(this.filteredOwnerBookings().length / this.ownerPageSize)))

  readonly paginatedOwnerBookings = computed(() => {
    const start = (this.ownerCurrentPage() - 1) * this.ownerPageSize

    return this.filteredOwnerBookings().slice(start, start + this.ownerPageSize)
  })

  changeOwnerFilter(filter: 'awaiting_approval' | 'paid' | 'refund_pending' | 'cancelled' | 'all'): void {
    this.ownerBookingFilter.set(filter)
    this.ownerCurrentPage.set(1)
  }

  changeOwnerPage(page: number): void {
    if (page < 1 || page > this.ownerTotalPages()) {
      return
    }

    this.ownerCurrentPage.set(page)
  }

  readonly currentPage = signal(1)
  readonly pageSize = 6

  readonly filteredBookings = computed(() => {
    const filter = this.bookingFilter()

    return this.bookings()
      .filter((booking) => {
        if (filter === 'all') {
          return true
        }

        if (filter === 'active') {
          return !['cancelled', 'declined'].includes(booking.paymentStatus)
        }

        return booking.paymentStatus === filter
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  })

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredBookings().length / this.pageSize)))

  readonly paginatedBookings = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize

    return this.filteredBookings().slice(start, start + this.pageSize)
  })

  changeFilter(filter: 'active' | 'paid' | 'cancelled' | 'declined' | 'all'): void {
    this.bookingFilter.set(filter)
    this.currentPage.set(1)
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages()) {
      return
    }

    this.currentPage.set(page)
  }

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
        error: (error: HttpErrorResponse) => {
          // eslint-disable-next-line no-console
          console.error('Create PaymentIntent error:', error)

          this.error.set(error.error?.errors?.[0]?.detail ?? 'Could not initialize payment. Please try again.')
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

  canReview(booking: Booking): boolean {
    return booking.paymentStatus === 'paid' && !booking.review && moment().isSameOrAfter(moment(booking.endAt), 'day')
  }

  openReview(bookingId: string, content: TemplateRef<unknown>): void {
    const booking = this.bookings().find((item) => item._id === bookingId)

    if (!booking || !this.canReview(booking)) {
      return
    }

    this.reviewBookingId.set(bookingId)

    const modal = this.modalService.open(content)

    modal.hidden.subscribe(() => {
      this.reviewBookingId.set(null)
    })
  }
  onReviewCreated(modal: NgbModalRef): void {
    modal.close('review-created')
    this.reviewBookingId.set(null)

    this.bookingService.getUserBooking().subscribe({
      next: (bookings) => {
        this.bookings.set(bookings)
      },
      error: () => {
        this.snackBar.open('Review saved, but bookings could not be refreshed.', 'Close', {
          duration: 5000,
        })
      },
    })

    this.snackBar.open('Review submitted successfully!', 'Close', {
      horizontalPosition: 'end',
      verticalPosition: 'top',
      duration: 5000,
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
