/* eslint-disable no-console */
import { CATEGORIES } from '../shared/rental.model'
import { RentalService } from '../shared/rental.service'

import { HttpErrorResponse } from '@angular/common/http'
import { Component, inject } from '@angular/core'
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
  selectedImage: File | null = null
  rentalCreateError = ''
  private rentalService = inject(RentalService)
  private router = inject(Router)

  formRental = new FormGroup({
    title: new FormControl('', Validators.required),
    city: new FormControl('', Validators.required),
    street: new FormControl('', Validators.required),
    country: new FormControl('', Validators.required),
    category: new FormControl('', Validators.required),
    bedrooms: new FormControl(0, [Validators.required, Validators.min(1)]),
    description: new FormControl('', Validators.required),
    dailyRate: new FormControl(0, [Validators.required, Validators.min(1)]),
    shared: new FormControl(false),
  })

  onImageSelected(event: Event): void {
    const input = <HTMLInputElement>event.target

    if (!input.files || input.files.length === 0) {
      this.selectedImage = null

      return
    }

    this.selectedImage = input.files[0]
  }

  onSubmit(): void {
    this.rentalCreateError = ''
    if (this.formRental.invalid) {
      this.rentalCreateError = 'Please check all required fields!'
      console.log('ERROR MESSAGE:', this.rentalCreateError)

      return
    }

    if (!this.selectedImage) {
      this.rentalCreateError = 'Choose image to continue!'

      return
    }

    const formData = new FormData()

    Object.entries(this.formRental.getRawValue()).forEach(([key, value]) => {
      formData.append(key, String(value))
    })

    formData.append('image', this.selectedImage)

    this.rentalService.createRental(formData).subscribe({
      next: (rental) => {
        this.rentalCreateError = ''
        this.router.navigate(['/rentals', rental._id])
      },
      error: (error: HttpErrorResponse) => {
        this.rentalCreateError = error.error?.errors?.[0]?.detail ?? 'An error occurred while creating the rental.'
      },
    })
  }
}
