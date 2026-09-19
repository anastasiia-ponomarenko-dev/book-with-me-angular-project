import { IRental } from '../shared/rental.model'

import { Component, Input } from '@angular/core'
import { RouterLink } from '@angular/router'

@Component({
  imports: [RouterLink],
  selector: 'app-rental-list-item',
  styleUrl: './rental-list-item.scss',
  templateUrl: './rental-list-item.html',
})
export class RentalListItem {
  @Input() rental?: IRental
}
