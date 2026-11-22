export interface Review {
  _id: string
  rating: number
  text: string
  createdAt: string
  user: {
    _id: string
    username: string
    avatar: string | null
  } | null
}
