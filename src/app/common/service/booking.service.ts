import { Observable } from 'rxjs'

import { Booking, CreateBooking } from '../../booking/shared/booking.model'

import { HttpClient } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  private http = inject(HttpClient)

  getUserBooking(): Observable<Booking[]> {
    return this.http.get<Booking[]>('http://localhost:3001/api/v1/bookings/manage')
  }

  createBooking(booking: CreateBooking): Observable<{ created: boolean }> {
    return this.http.post<{ created: boolean }>('http://localhost:3001/api/v1/bookings', booking)
  }
}
