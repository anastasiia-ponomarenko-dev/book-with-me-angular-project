import { NgPipesModule } from 'ngx-pipes'

import { Booking } from '../../booking/shared/booking.model'
import { BookingService } from '../../common/service/booking.service'

import { DatePipe } from '@angular/common'
import { Component, OnInit, inject, signal } from '@angular/core'
import { RouterLink } from '@angular/router'

@Component({
  imports: [RouterLink, DatePipe, NgPipesModule],
  selector: 'app-manage-booking',
  styleUrl: './manage-booking.scss',
  templateUrl: './manage-booking.html',
})
export class ManageBooking implements OnInit {
  private bookingService = inject(BookingService)

  bookings = signal<Booking[]>([])
  loading = signal(true)
  error = signal('')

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
  }
}
