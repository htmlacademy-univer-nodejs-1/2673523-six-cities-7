import { CITIES, Sorting, TYPES } from '../const';

export type CityName = (typeof CITIES)[number];
export type Type = typeof TYPES[number];
export type SortName = keyof typeof Sorting;

export type Location = {
  latitude: number;
  longitude: number;
};

export type City = {
  name: CityName;
  location: Location;
};

export type User = {
  id: string;
  name: string;
  avatarUrl: string;
  type: 'regular' | 'pro';
  email: string;
};

export type UserAuth = Pick<User, 'email'> & { password: string };
export type CommentAuth = Pick<Comment, 'text' | 'rating'> &
  Pick<Offer, 'id'>;
export type FavoriteAuth = Pick<Offer, 'id'> & { status: 1 | 0 };
export type UserRegister = UserAuth & Pick<User, 'name' | 'type'> & { avatar?: File };
export type AuthResponse = { token: string; user: User };

export type Comment = {
  id: string;
  text: string;
  postDate: string;
  rating: number;
  author: User;
};

export type OfferPreview = Pick<NewOffer, 'title' | 'city' | 'previewImage' | 'isPremium' | 'type' | 'price' | 'location'> & {
  id: string;
  postDate: string;
  rating: number;
  isFavorite: boolean;
  commentsCount: number;
};

export type Offer = OfferPreview & NewOffer & { author: User };

export type NewOffer = {
  title: string;
  description: string;
  city: CityName;
  previewImage: string;
  photos: string[];
  isPremium: boolean;
  type: Type;
  roomsCount: number;
  guestsCount: number;
  price: number;
  amenities: string[];
  location: Location;
};
