import { Observable } from 'rxjs'

import { Booking, CreateBooking } from '../../booking/shared/booking.model'

import { HttpClient } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  private http = inject(HttpClient)
  createPaymentIntent(bookingId: string): Observable<{ clientSecret: string }> {
    return this.http.post<{ clientSecret: string }>(`http://localhost:3001/api/v1/bookings/${bookingId}/payment-intent`, {})
  }
  getOwnerBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>('http://localhost:3001/api/v1/bookings/owner')
  }

  confirmBooking(bookingId: string): Observable<Booking> {
    return this.http.patch<Booking>(`http://localhost:3001/api/v1/bookings/${bookingId}/confirm`, {})
  }

  declineBooking(bookingId: string): Observable<Booking> {
    return this.http.patch<Booking>(`http://localhost:3001/api/v1/bookings/${bookingId}/decline`, {})
  }

  createReview(bookingId: string, review: { rating: number; text: string }): Observable<{ created: boolean }> {
    return this.http.post<{ created: boolean }>(`http://localhost:3001/api/v1/reviews?bookingId=${bookingId}`, review)
  }

  getBookingPaymentStatus(bookingId: string): Observable<{ _id: string; paymentStatus: Booking['paymentStatus'] }> {
    return this.http.get<{
      _id: string
      paymentStatus: Booking['paymentStatus']
    }>(`http://localhost:3001/api/v1/bookings/${bookingId}`)
  }

  getUserBooking(): Observable<Booking[]> {
    return this.http.get<Booking[]>('http://localhost:3001/api/v1/bookings/manage')
  }

  createBooking(booking: CreateBooking): Observable<{ created: boolean; _id: string }> {
    return this.http.post<{ created: boolean; _id: string }>('http://localhost:3001/api/v1/bookings', booking)
  }
}
