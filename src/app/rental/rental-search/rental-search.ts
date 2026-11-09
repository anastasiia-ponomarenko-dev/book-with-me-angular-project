import { NgPipesModule } from 'ngx-pipes'

import { RentalListItem } from '../rental-list-item/rental-list-item'
import { IRental } from '../shared/rental.model'
import { RentalService } from '../shared/rental.service'

import { HttpErrorResponse } from '@angular/common/http'
import { Component, OnInit, inject, signal } from '@angular/core'
import { ActivatedRoute } from '@angular/router'

@Component({
  imports: [RentalListItem, NgPipesModule],
  selector: 'app-rental-search',
  styleUrl: './rental-search.scss',
  templateUrl: './rental-search.html',
})
export class RentalSearch implements OnInit {
  private route = inject(ActivatedRoute)
  private rentalService = inject(RentalService)
  searchError = []

  city = this.route.snapshot.paramMap.get('city')

  rentals = signal<IRental[]>([])

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const city = params.get('city')
      if (!city) {
        return
      }

      this.city = city

      this.searchRentals()
    })
  }

  searchRentals(): void {
    if (!this.city) {
      return
    }

    this.rentalService.getRentalsByCity(this.city).subscribe({
      next: (rentals) => {
        this.rentals.set(rentals)
        this.searchError = []
      },
      error: (error: HttpErrorResponse) => {
        this.rentals.set([])

        this.searchError = error.error?.errors?.[0]?.detail ?? 'Something went wrong'
      },
    })
  }
}
