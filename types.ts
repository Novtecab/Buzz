export type Language = 'en' | 'sv';
export type Location = 'se' | 'pk';
export type Currency = 'sek' | 'pkr';
export type Category = 'home' | 'car' | 'bike' | 'storage';

export interface Item {
  id: string;
  category: Category;
  type: 'service' | 'product';
  name: {
    en: string;
    sv: string;
  };
  description: {
    en: string;
    sv: string;
  };
  price: {
    sek: number;
    pkr: number;
  };
  imageUrl: string;
}

export interface CartItem extends Item {
  cartId: string;
  bookingDate?: string;
  bookingTime?: string;
}

export interface Address {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}
