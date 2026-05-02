export interface ProductImage {
  id: number;
  url: string;
  alt: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Review {
  id: number;
  author: string;
  initials: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  mrp: number;
  rating: number;
  review_count: number;
  is_featured: boolean;
  category: string;
  images: ProductImage[];
  sizes: string[];
  specs: ProductSpec[];
  badge?: string;
}

export interface RelatedProduct {
  id: string;
  name: string;
  price: number;
  mrp: number;
  rating: number;
  emoji: string;
  bg: string;
}
