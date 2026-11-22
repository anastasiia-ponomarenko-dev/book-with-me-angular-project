import { finalize } from 'rxjs'

import { BookingService } from '../../../common/service/booking.service'

import { HttpErrorResponse } from '@angular/common/http'
import { Component, inject, input, output, signal } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-booking-review',
  styleUrl: './booking-review.scss',
  templateUrl: './booking-review.html',
})
export class BookingReview {
  readonly bookingId = input.required<string>()
  readonly reviewCreated = output<void>()

  readonly submitting = signal(false)
  readonly error = signal('')

  private bookingService = inject(BookingService)

  readonly reviewForm = new FormGroup({
    rating: new FormControl(5, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), Validators.max(5)],
    }),
    text: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  })
  submitReview(): void {
    if (this.reviewForm.invalid || this.submitting()) {
      this.reviewForm.markAllAsTouched()

      return
    }

    this.submitting.set(true)
    this.error.set('')

    this.bookingService
      .createReview(this.bookingId(), this.reviewForm.getRawValue())
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => {
          this.reviewCreated.emit()
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(error.error?.errors?.[0]?.detail ?? 'Failed to submit review.')
        },
      })
  }
}
