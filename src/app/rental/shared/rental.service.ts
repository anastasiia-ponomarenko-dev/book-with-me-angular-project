import { Observable } from 'rxjs'

import { IRental } from './rental.model'

import { HttpClient } from '@angular/common/http'
import { Injectable, inject } from '@angular/core'

@Injectable({ providedIn: 'root' })
export class RentalService {
  private http = inject(HttpClient)

  getRental(id: string): Observable<IRental> {
    return this.http.get<IRental>(`http://localhost:3001/api/v1/rentals/${id}`)
  }
  getCities(search: string): Observable<string[]> {
    return this.http.get<string[]>(`http://localhost:3001/api/v1/rentals/cities?search=${encodeURIComponent(search)}`)
  }
  getRentalsByCity(city: string): Observable<IRental[]> {
    return this.http.get<IRental[]>(`http://localhost:3001/api/v1/rentals?city=${city}`)
  }
  createRental(rentaldata: FormData): Observable<IRental> {
    return this.http.post<IRental>('http://localhost:3001/api/v1/rentals', rentaldata)
  }
  getRentals(): Observable<IRental[]> {
    return this.http.get<IRental[]>('http://localhost:3001/api/v1/rentals')
  }
}
