/* eslint-disable no-console */
import { Stripe, StripeElements, loadStripe } from '@stripe/stripe-js'
import { finalize, switchMap, take, takeWhile, timer } from 'rxjs'

import { BookingService } from '../common/service/booking.service'

import { AfterViewInit, Component, ElementRef, ViewChild, inject, input, output, signal } from '@angular/core'
import { MatSnackBar } from '@angular/material/snack-bar'

@Component({
  imports: [],
  selector: 'app-payment',
  styleUrl: './payment.scss',
  templateUrl: './payment.html',
})
export class Payment implements AfterViewInit {
  clientSecret = input.required<string>()
  readonly bookingId = input.required<string>()
  private readonly bookingService = inject(BookingService)
  readonly paymentSuccess = output<void>()
  private readonly snackBar = inject(MatSnackBar)

  @ViewChild('paymentElement')
  paymentElement!: ElementRef<HTMLDivElement>

  private stripe: Stripe | null = null
  private elements: StripeElements | null = null
  processing = signal(false)
  paymentError = signal('')

  async pay(): Promise<void> {
    if (!this.stripe || !this.elements || this.processing()) {
      return
    }

    this.processing.set(true)
    this.paymentError.set('')

    try {
      const { error } = await this.stripe.confirmPayment({
        elements: this.elements,
        confirmParams: {
          return_url: `${window.location.origin}/bookings`,
        },
        redirect: 'if_required',
      })

      if (error) {
        this.showPaymentError(error.message ?? 'Payment failed.')
        this.processing.set(false)

        return
      }

      timer(0, 2000)
        .pipe(
          take(15),
          switchMap(() => this.bookingService.getBookingPaymentStatus(this.bookingId())),
          takeWhile(({ paymentStatus }) => paymentStatus === 'pending', true),
          finalize(() => this.processing.set(false)),
        )
        .subscribe({
          next: ({ paymentStatus }) => {
            console.log('Payment status from Backend:', paymentStatus)
            if (paymentStatus === 'awaiting_approval' || paymentStatus === 'paid') {
              this.paymentError.set('')
              this.paymentSuccess.emit()
            } else if (paymentStatus === 'failed') {
              this.showPaymentError('Payment failed.')
            } else {
              this.paymentError.set('Waiting for payment confirmation...')
            }
          },
          error: () => {
            this.showPaymentError('Could not verify payment status.')
          },
        })
    } catch {
      this.paymentError.set('An unexpected payment error occurred.')
      this.processing.set(false)
    }
  }
  async ngAfterViewInit(): Promise<void> {
    this.stripe = await loadStripe(
      'pk_test_51UcLgn1MoAJbcjOdo3APabVlyrNBSFAGyTzrwuUu6FuGIplg8nBrc6onRHX77AljrBQegsDU4O9koSnqV1pKc8Xa00enUbxjFh',
    )
    if (!this.stripe) {
      this.showPaymentError('Stripe could not be loaded')

      return
    }

    this.elements = this.stripe.elements({
      clientSecret: this.clientSecret(),
    })

    const paymentElement = this.elements.create('payment')

    paymentElement.mount(this.paymentElement.nativeElement)
  }
  private showPaymentError(message: string): void {
    this.paymentError.set(message)

    this.snackBar.open(message, 'Close', {
      duration: 5000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['booking-error-snackbar'],
    })
  }
}
