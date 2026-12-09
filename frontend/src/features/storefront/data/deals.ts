export interface Deal {
  id: string;
  name: string;
  category: string;
  originalPrice: number;
  discountPrice: number;
  discountPercent: number;
  claimedPercent: number;
  image: string;
}

export const flashDeals: Deal[] = [
  {
    id: "deal-1",
    name: "Sony WH-1000XM5 Noise-Cancelling",
    category: "Electronics",
    originalPrice: 399,
    discountPrice: 249,
    discountPercent: 38,
    claimedPercent: 78,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "deal-2",
    name: "Barista Touch Espresso Machine",
    category: "Home & Living",
    originalPrice: 349,
    discountPrice: 199,
    discountPercent: 43,
    claimedPercent: 85,
    image:
      "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "deal-3",
    name: "Classic Leather Biker Jacket",
    category: "Fashion",
    originalPrice: 269,
    discountPrice: 149,
    discountPercent: 45,
    claimedPercent: 62,
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: "deal-4",
    name: "Pro Wireless Gaming Controller",
    category: "Toys & Games",
    originalPrice: 99,
    discountPrice: 49,
    discountPercent: 50,
    claimedPercent: 92,
    image:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=400&q=80",
  },
];
