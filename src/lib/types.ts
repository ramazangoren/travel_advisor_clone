export type PlaceType = "restaurants" | "hotels" | "attractions";

export type Place = {
  id: string;
  type: PlaceType;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string | null;
  phone: string | null;
  website: string | null;
  photo_url: string | null;
  price_level: "$" | "$$" | "$$$" | "$$$$" | null;
  cuisine: string[];
  rating: number;
  num_reviews: number;
};

export type Review = {
  id: string;
  place_id: string;
  user_id: string;
  rating: number;
  comment: string;
  author_name: string;
  created_at: string;
};

export type Bounds = { south: number; west: number; north: number; east: number };

export const TYPES: { value: PlaceType; label: string; singular: string }[] = [
  { value: "restaurants", label: "Restaurants", singular: "Restaurant" },
  { value: "hotels", label: "Hotels", singular: "Hotel" },
  { value: "attractions", label: "Attractions", singular: "Attraction" },
];

/** Default map view: Hagen. */
export const DEFAULT_CENTER = { lat: 51.3594, lng: 7.4748 };
