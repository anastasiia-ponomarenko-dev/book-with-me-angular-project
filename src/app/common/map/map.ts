import { CamelizePipe } from 'ngx-pipes'

import { MapService } from './map.server'

import { ChangeDetectorRef, Component, Input, inject } from '@angular/core'
import { GoogleMap, MapCircle } from '@angular/google-maps'

@Component({
  imports: [GoogleMap, MapCircle],
  providers: [MapService, CamelizePipe],
  selector: 'app-map',
  styleUrl: './map.scss',
  templateUrl: './map.html',
})
export class Map {
  @Input() location!: string

  private mapService = inject(MapService)
  private crd = inject(ChangeDetectorRef)

  center: google.maps.LatLngLiteral = {
    lat: 37.7749,
    lng: -122.4194,
  }

  zoom = 12
  radius = 5000
  circleOptions: google.maps.CircleOptions = {
    fillOpacity: 0.2,
    strokeWeight: 2,
  }

  isReady = false
  mapError = false

  mapReadyHandler(): void {
    this.mapService.getGeoLocation(this.location).subscribe({
      next: (coordinates) => {
        this.center = coordinates
        this.isReady = true
        this.crd.detectChanges()
      },
      error: () => {
        this.mapError = true
        this.crd.detectChanges()
      },
    })
  }
}
