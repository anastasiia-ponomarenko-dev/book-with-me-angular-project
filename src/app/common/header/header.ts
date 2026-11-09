import { filter } from 'rxjs'

import { UserService } from '../../auth/shared/auth.service'
import { RentalService } from '../../rental/shared/rental.service'

import { Component, OnInit, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { NavigationEnd, Router, RouterLink } from '@angular/router'

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrls: ['./header.scss'],
  imports: [FormsModule, RouterLink],
})
export class HeaderComponent implements OnInit {
  protected auth = inject(UserService)
  private router = inject(Router)
  private rentalService = inject(RentalService)
  searchValue = signal('')

  cities = signal<string[]>([])

  ngOnInit(): void {
    this.setCityFromUrl(this.router.url)

    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.setCityFromUrl(this.router.url)
    })
  }
  private setCityFromUrl(url: string): void {
    const match = url.match(/\/rentals\/([^/]+)\/homes/)

    if (!match) {
      this.searchValue.set('')

      return
    }

    const city = decodeURIComponent(match[1])

    this.searchValue.set(
      city
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' '),
    )
  }

  searchCities(value: string): void {
    const search = value.trim()

    if (search.length < 2) {
      this.cities.set([])

      return
    }

    this.rentalService.getCities(search).subscribe({
      next: (cities) => {
        this.cities.set(cities)
      },
      error: () => {
        this.cities.set([])
      },
    })
  }

  searchCity(city: string): void {
    const searchCity = city.trim().toLowerCase()

    if (!searchCity) {
      this.router.navigateByUrl('/rentals')

      return
    }

    this.searchValue.set(city)
    this.cities.set([])
    this.router.navigateByUrl(`/rentals/${searchCity}/homes`)
  }

  logout(): void {
    this.auth.logout()
    this.router.navigate(['/auth'])
  }
}
