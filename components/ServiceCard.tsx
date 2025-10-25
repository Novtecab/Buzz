
import React, { useRef } from 'react';
import type { Item, Language, Currency } from '../types';

interface ServiceCardProps {
  item: Item;
  onAction: (item: Item, imageElement: HTMLImageElement) => void;
  language: Language;
  currency: Currency;
  locale: string;
  t: any;
}

const formatCurrency = (amount: number, currency: Currency, locale: string) => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const ServiceCard: React.FC<ServiceCardProps> = ({ item, onAction, language, currency, locale, t }) => {
  const imageRef = useRef<HTMLImageElement>(null);
  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden transform transition-transform duration-300 hover:scale-105 hover:shadow-2xl flex flex-col">
      <img ref={imageRef} src={item.imageUrl} alt={item.name[language]} className="w-full h-48 object-cover" />
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-gray-800 mb-2">{item.name[language]}</h3>
        <p className="text-gray-600 text-sm mb-4 flex-grow">{item.description[language]}</p>
        <div className="flex justify-between items-center mt-auto">
          <p className="text-lg font-semibold text-primary">
            {formatCurrency(item.price[currency], currency, locale)}
          </p>
          <button
            onClick={() => {
              if (imageRef.current) {
                onAction(item, imageRef.current);
              }
            }}
            className="bg-primary text-white font-bold py-2 px-4 rounded-full transition-colors duration-300 hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            {t.addToCart}
          </button>
        </div>
      </div>
    </div>
  );
};
