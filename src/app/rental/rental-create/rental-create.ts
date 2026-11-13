/* eslint-disable no-console */
import { CATEGORIES, RENTAL_AMENITIES, RentalAmenity } from '../shared/rental.model'
import { RentalService } from '../shared/rental.service'

import { HttpErrorResponse } from '@angular/common/http'
import { Component, inject, signal } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { Router } from '@angular/router'

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-rental-create',
  styleUrl: './rental-create.scss',
  templateUrl: './rental-create.html',
})
export class RentalCreate {
  rentalCategories = CATEGORIES
  rentalAmenities = RENTAL_AMENITIES
  selectedImage: File | null = null
  rentalCreateError = ''
  private rentalService = inject(RentalService)
  private router = inject(Router)
  previewImage = signal<string | null>(null)
  imageError = signal('')

  formRental = new FormGroup({
    title: new FormControl('', Validators.required),
    city: new FormControl('', Validators.required),
    street: new FormControl('', Validators.required),
    country: new FormControl('', Validators.required),
    category: new FormControl('', Validators.required),
    bedrooms: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    guests: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    beds: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    amenities: new FormControl<RentalAmenity[]>([], { nonNullable: true }),
    description: new FormControl('', Validators.required),
    dailyRate: new FormControl(0, [Validators.required, Validators.min(1)]),
    shared: new FormControl(false),
  })
  onAmenityChange(amenity: RentalAmenity, checked: boolean): void {
    const control = this.formRental.controls.amenities
    const current = control.value

    control.setValue(checked ? [...new Set([...current, amenity])] : current.filter((item) => item !== amenity))
  }

  onImageSelected(event: Event): void {
    const input = <HTMLInputElement>event.target
    const file = input.files?.[0]

    this.imageError.set('')
    this.selectedImage = null
    this.previewImage.set(null)

    if (!file) {
      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    const maxSize = 5 * 1024 * 1024

    if (!allowedTypes.includes(file.type)) {
      this.imageError.set('Only JPG, PNG and WebP images are allowed.')
      input.value = ''

      return
    }

    if (file.size > maxSize) {
      this.imageError.set('Image size must not exceed 5 MB.')
      input.value = ''

      return
    }

    this.selectedImage = file

    const reader = new FileReader()

    reader.onload = (): void => {
      this.previewImage.set(<string>reader.result)
    }

    reader.readAsDataURL(file)
  }
  cancelImageChange(): void {
    this.selectedImage = null
    this.previewImage.set(null)
    this.imageError.set('')
  }

  onSubmit(): void {
    this.rentalCreateError = ''
    if (this.formRental.invalid) {
      this.rentalCreateError = 'Please check all required fields!'

      return
    }

    if (!this.selectedImage) {
      this.rentalCreateError = 'Choose image to continue!'

      return
    }

    const formValues = this.formRental.getRawValue()
    const formData = new FormData()

    Object.entries(formValues).forEach(([key, value]) => {
      if (key === 'amenities' || key === 'image') {
        return
      }

      formData.append(key, String(value))
    })

    formData.append('amenities', JSON.stringify(formValues.amenities))

    if (this.selectedImage) {
      formData.append('image', this.selectedImage)
    }

    formData.forEach((value, key): void => {
      console.log('FORM DATA:', key, value)
    })

    this.rentalService.createRental(formData).subscribe({
      next: (rental) => {
        this.rentalCreateError = ''
        this.router.navigate(['/rentals', rental._id])
      },
      error: (error: HttpErrorResponse): void => {
        console.error('CREATE RENTAL ERROR:', error)
        console.error('BACKEND RESPONSE:', error.error)

        this.rentalCreateError = error.error?.errors?.[0]?.detail ?? error.error?.error ?? 'Failed to create rental.'
      },
    })
  }
}
