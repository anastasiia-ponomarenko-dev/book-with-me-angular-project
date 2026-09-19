import { Observable, of } from 'rxjs'

import { IRental } from './rental.model'

import { Injectable } from '@angular/core'

@Injectable({ providedIn: 'root' })
export class RentalService {
  private rentals: IRental[] = [
    {
      id: 1,
      title: 'Central Apartment1',
      city: 'Malibu',
      street: 'Diagon Street',
      category: 'apartment',
      image: 'https://placehold.co/360x250',
      bedrooms: 2,
      description: 'Very comfortable apartment',
      dailyRate: 58,
      shared: false,
      createdAt: '12/03/2017',
    },
    {
      id: 2,
      title: 'Central Apartment2',
      city: 'Filladelphia',
      street: 'German Street',
      category: 'condo',
      image: 'https://placehold.co/360x250',
      bedrooms: 2,
      description: 'Very comfortable apartment',
      dailyRate: 58,
      shared: true,
      createdAt: '05/10/2018',
    },
    {
      id: 3,
      title: 'Central Apartment3',
      city: 'Boston',
      street: 'Main Street',
      category: 'hause',
      image: 'https://placehold.co/360x250',
      bedrooms: 5,
      description: 'Very comfortable apartment',
      dailyRate: 450,
      shared: false,
      createdAt: '30/07/2017',
    },
    {
      id: 4,
      title: 'Central Apartment4',
      city: 'Miami',
      street: 'Palm Street',
      category: 'apartment',
      image: 'https://placehold.co/360x250',
      bedrooms: 2,
      description: 'Very comfortable apartment',
      dailyRate: 79,
      shared: true,
      createdAt: '14/03/2018',
    },
  ]
  getRental(id: number): Observable<IRental | undefined> {
    return of(this.rentals.find((rental) => rental.id === id))
  }
  getRentals(): Observable<IRental[]> {
    return of(this.rentals)
  }
}
