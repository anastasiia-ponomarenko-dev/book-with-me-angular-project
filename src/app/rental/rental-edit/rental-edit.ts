import { UserService } from '../../auth/shared/auth.service'
import { CATEGORIES, RENTAL_AMENITIES, RentalAmenity } from '../shared/rental.model'
import { RentalService } from '../shared/rental.service'

import { Component, OnInit, inject, signal } from '@angular/core'
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router } from '@angular/router'

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-rental-edit',
  styleUrl: './rental-edit.scss',
  templateUrl: './rental-edit.html',
})
export class RentalEdit implements OnInit {
  private userService = inject(UserService)
  private rentalService = inject(RentalService)
  private route = inject(ActivatedRoute)
  private router = inject(Router)

  rentalCategories = CATEGORIES
  rentalAmenities = RENTAL_AMENITIES
  rentalId = ''
  loading = signal(true)
  error = signal('')
  currentImage = signal('')
  previewImage = signal<string | null>(null)
  imageError = signal('')

  formRental = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: Validators.required }),
    city: new FormControl('', { nonNullable: true, validators: Validators.required }),
    street: new FormControl('', { nonNullable: true, validators: Validators.required }),
    country: new FormControl('', { nonNullable: true }),
    category: new FormControl('', { nonNullable: true, validators: Validators.required }),
    bedrooms: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    guests: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    beds: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    amenities: new FormControl<RentalAmenity[]>([], { nonNullable: true }),
    description: new FormControl('', { nonNullable: true, validators: Validators.required }),
    dailyRate: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    shared: new FormControl(false, { nonNullable: true }),
  })
  selectedImage: File | null = null

  onImageSelected(event: Event): void {
    const input = <HTMLInputElement>event.target
    const file = input.files?.[0]

    this.imageError.set('')

    if (!file) {
      this.selectedImage = null
      this.previewImage.set(null)

      return
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    const maxSize = 5 * 1024 * 1024

    if (!allowedTypes.includes(file.type)) {
      this.imageError.set('Only JPG, PNG and WebP images are allowed.')
      this.selectedImage = null
      this.previewImage.set(null)
      input.value = ''

      return
    }

    if (file.size > maxSize) {
      this.imageError.set('Image size must not exceed 5 MB.')
      this.selectedImage = null
      this.previewImage.set(null)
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
  saving = signal(false)
  saveError = signal('')
  onSubmit(): void {
    this.saveError.set('')

    if (this.formRental.invalid) {
      this.formRental.markAllAsTouched()
      this.saveError.set('Please check all required fields!')

      return
    }

    if (this.saving()) {
      return
    }

    const formValues = this.formRental.getRawValue()
    const formData = new FormData()

    Object.entries(formValues).forEach(([key, value]) => {
      if (key === 'amenities') {
        return
      }

      formData.append(key, String(value))
    })

    formData.append('amenities', JSON.stringify(formValues.amenities))

    if (this.selectedImage) {
      formData.append('image', this.selectedImage)
    }

    this.saving.set(true)

    this.rentalService.updateRental(this.rentalId, formData).subscribe({
      next: (updatedRental) => {
        this.saving.set(false)
        this.router.navigate(['/rentals', updatedRental._id])
      },
      error: (err) => {
        this.saveError.set(err.error?.errors?.[0]?.detail ?? 'Failed to update rental.')
        this.saving.set(false)
      },
    })
  }
  onAmenityChange(amenity: RentalAmenity, checked: boolean): void {
    const control = this.formRental.controls.amenities
    const current = control.value

    control.setValue(checked ? [...new Set([...current, amenity])] : current.filter((item) => item !== amenity))
  }

  ngOnInit(): void {
    this.rentalId = this.route.snapshot.paramMap.get('rentalId') ?? ''

    if (!this.rentalId) {
      this.error.set('Rental ID is missing.')
      this.loading.set(false)

      return
    }

    this.rentalService.getRental(this.rentalId).subscribe({
      next: (rental) => {
        const currentUserId = this.userService.getUserId()

        if (!currentUserId || String(rental.user._id) !== currentUserId) {
          this.router.navigate(['/rentals'])

          return
        }

        this.formRental.patchValue({
          title: rental.title,
          city: rental.city,
          street: rental.street,
          country: rental.country ?? '',
          category: rental.category,
          bedrooms: rental.bedrooms,
          guests: rental.guests ?? 1,
          beds: rental.beds ?? 1,
          amenities: rental.amenities ?? [],
          description: rental.description,
          dailyRate: rental.dailyRate,
          shared: rental.shared,
        })
        const image = rental.image

        this.currentImage.set(image.startsWith('http') || image.startsWith('/images/') ? image : `http://localhost:3001/uploads/${image}`)

        this.loading.set(false)
      },
      error: () => {
        this.error.set('Failed to load rental.')
        this.loading.set(false)
      },
    })
  }
}
