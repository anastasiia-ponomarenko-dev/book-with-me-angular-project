import { IRental } from '../shared/rental.model'

import { Component, inject } from '@angular/core'
import { ActivatedRoute } from '@angular/router'

@Component({
  imports: [],
  selector: 'app-rental-detail',
  styleUrl: './rental-detail.scss',
  templateUrl: './rental-detail.html',
})
export class RentalDetail {
  private route = inject(ActivatedRoute)

  rental: IRental = this.route.snapshot.data['rental']
}
