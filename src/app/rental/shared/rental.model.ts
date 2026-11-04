import { Booking } from '../../booking/shared/booking.model'

export interface IRental {
  _id: string
  id: number
  title: string
  city: string
  street: string
  country: string
  category: string
  image: string
  bedrooms: number
  description: string
  dailyRate: number
  shared: boolean
  createdAt: string
  bookings: Booking[]
}
