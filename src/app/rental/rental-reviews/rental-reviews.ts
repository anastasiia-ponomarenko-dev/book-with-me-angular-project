import { Review } from '../shared/review.model'

import { DatePipe, DecimalPipe } from '@angular/common'
import { Component, computed, input, signal } from '@angular/core'

@Component({
  imports: [DatePipe, DecimalPipe],
  selector: 'app-rental-reviews',
  styleUrl: './rental-reviews.scss',
  templateUrl: './rental-reviews.html',
})
export class RentalReviews {
  readonly reviews = input<Review[]>([])
  readonly showAll = signal(false)

  readonly visibleRewiews = computed(() => {
    const reviews = this.reviews()

    return this.showAll() ? reviews : reviews.slice(0, 10)
  })

  toggleReviews(): void {
    this.showAll.update((value) => !value)
  }

  readonly averageRating = computed(() => {
    const reviews = this.reviews()

    if (!reviews.length) {
      return 0
    }

    const sum = reviews.reduce((total, review) => total + review.rating, 0)

    return sum / reviews.length
  })
}
