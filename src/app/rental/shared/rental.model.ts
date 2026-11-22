import { Booking } from '../../booking/shared/booking.model'

import { Review } from './review.model'

export const CATEGORIES = ['house', 'apartment', 'condo']

export interface IRental {
  _id: string
  title: string
  city: string
  street: string
  country: string
  category: string
  image: string
  bedrooms: number
  guests: number
  beds: number
  amenities: RentalAmenity[]
  description: string
  dailyRate: number
  shared: boolean
  createdAt: string
  user: {
    _id: string
    username: string
    avatar: string | null
  }
  bookings: Booking[]
  deletedAt?: string | null
  reviews?: Review[]
}

export enum RentalAmenity {
  Cooling = 'COOLING',
  Heating = 'HEATING',
  Iron = 'IRON',
  WorkingArea = 'WORKING_AREA',
  WashingMachine = 'WASHING_MACHINE',
  Dishwasher = 'DISHWASHER',
}

export const RENTAL_AMENITIES = [
  { value: RentalAmenity.Cooling, label: 'Cooling', icon: 'fa fa-asterisk' },
  { value: RentalAmenity.Heating, label: 'Heating', icon: 'fa fa-thermometer' },
  { value: RentalAmenity.Iron, label: 'Iron', icon: 'fa fa-location-arrow' },
  { value: RentalAmenity.WorkingArea, label: 'Working area', icon: 'fa fa-desktop' },
  { value: RentalAmenity.WashingMachine, label: 'Washing machine', icon: 'fa-solid fa-socks' },
  { value: RentalAmenity.Dishwasher, label: 'Dishwasher', icon: 'fa-solid fa-kitchen-set' },
]
