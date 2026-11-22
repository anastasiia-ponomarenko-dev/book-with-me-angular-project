import { NgPipesModule } from 'ngx-pipes'

import { Map } from '../../common/map/map'
import { RentalReviews } from '../rental-reviews/rental-reviews'
import { IRental, RENTAL_AMENITIES } from '../shared/rental.model'

import { RentalDetailBooking } from './rental-detail-booking/rental-detail-booking'

import { Component, inject } from '@angular/core'
import { ActivatedRoute } from '@angular/router'

@Component({
  imports: [NgPipesModule, Map, RentalDetailBooking, RentalReviews],
  selector: 'app-rental-detail',
  styleUrl: './rental-detail.scss',
  templateUrl: './rental-detail.html',
})
export class RentalDetail {
  private route = inject(ActivatedRoute)

  rentalAmenities = RENTAL_AMENITIES

  rental: IRental = this.route.snapshot.data['rental']
}
