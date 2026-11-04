import { Observable } from 'rxjs'

import { CreateBooking } from '../../booking/shared/booking.model'

import { HttpClient } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  private http = inject(HttpClient)

  createBooking(booking: CreateBooking): Observable<{ created: boolean }> {
    return this.http.post<{ created: boolean }>('http://localhost:3001/api/v1/bookings', booking)
  }
}
