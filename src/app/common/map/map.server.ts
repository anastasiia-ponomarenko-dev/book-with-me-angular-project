import { CamelizePipe } from 'ngx-pipes'
import { Observable, of } from 'rxjs'

import { Injectable, inject } from '@angular/core'

interface Coordinates {
  lat: number
  lng: number
}

@Injectable()
export class MapService {
  private locationCache: Record<string, Coordinates> = {}

  private camelizePipe = inject(CamelizePipe)

  private camelize(value: string): string {
    return this.camelizePipe.transform(value)
  }

  private setLocationCache(location: string, coordinates: Coordinates): MapService['locationCache'] {
    const camelizedLocation = this.camelize(location)

    this.locationCache[camelizedLocation] = coordinates

    return this.locationCache
  }

  private isLocationCached(location: string): boolean {
    return !!this.locationCache[this.camelize(location)]
  }

  private geocoderLocation(location: string): Observable<google.maps.LatLngLiteral> {
    return new Observable((observer) => {
      const geoCoder = new google.maps.Geocoder()

      geoCoder.geocode({ address: location }, (results, status) => {
        if (status === 'OK' && results?.[0]) {
          const geometry = results[0].geometry.location

          const coordinates = {
            lat: geometry.lat(),
            lng: geometry.lng(),
          }

          this.setLocationCache(location, coordinates)

          observer.next(coordinates)
          observer.complete()
        } else {
          observer.error('Location is not found')
        }
      })
    })
  }

  getGeoLocation(location: string): Observable<google.maps.LatLngLiteral> {
    if (this.isLocationCached(location)) {
      return of(this.locationCache[this.camelize(location)])
    }

    return this.geocoderLocation(location)
  }
}
