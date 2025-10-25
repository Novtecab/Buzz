import React from 'react';
import type { Category } from '../types';

interface CategoryTabsProps {
  activeCategory: Category;
  setActiveCategory: (category: Category) => void;
  t: any;
}

const HomeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 21v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21m0 0h4.5V3.545M12.75 21h7.5V10.75M2.25 21h1.5m18 0h-18M2.25 9l4.5-1.636M18.75 3l-1.5.545m0 6.205l3 1m1.5.5-1.5-.5M5.25 7.136l4.5-1.636" />
    </svg>
);

const CarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.125-.504 1.125-1.125V14.25m-17.25 4.5h10.5a2.25 2.25 0 002.25-2.25V6.75a2.25 2.25 0 00-2.25-2.25H6.375a2.25 2.25 0 00-2.25 2.25v11.25Z" />
    </svg>
);

const BikeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 18a3 3 0 100-6 3 3 0 000 6zM19 18a3 3 0 100-6 3 3 0 000 6z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l3-11h4l3 11" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 8h7" />
    </svg>
);

const BoxIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25v7.5a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15.75V8.25m18 0V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v2.25m18 0h-5.25m-1.5-1.5v-2.25m-7.5 0v2.25m-1.5 1.5H3" />
    </svg>
);


export const CategoryTabs: React.FC<CategoryTabsProps> = ({ activeCategory, setActiveCategory, t }) => {
  const tabs: { key: Category; label: string, icon: React.ReactNode }[] = [
    { key: 'home', label: t.homeServices, icon: <HomeIcon className="w-7 h-7" /> },
    { key: 'car', label: t.carServices, icon: <CarIcon className="w-7 h-7" /> },
    { key: 'bike', label: t.bikeRentals, icon: <BikeIcon className="w-7 h-7" /> },
    { key: 'storage', label: t.storageRentals, icon: <BoxIcon className="w-7 h-7" /> },
  ];

  return (
    <div className="mb-8">
      <div className="flex justify-center border-b-2 border-gray-200 flex-wrap">
        {tabs.map((tab) => (
          <div
            key={tab.key}
            className={`relative group px-4 md:px-6 py-3 transition-colors duration-300 ease-in-out -mb-0.5
              ${
                activeCategory === tab.key
                  ? 'border-b-4 border-primary'
                  : 'border-b-4 border-transparent'
              }`}
          >
            <button
              onClick={() => setActiveCategory(tab.key)}
              className={`flex items-center justify-center p-2 rounded-lg transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary
                ${
                  activeCategory === tab.key
                    ? 'text-primary'
                    : 'text-gray-500 hover:text-primary'
                }`}
              aria-label={tab.label}
            >
              {tab.icon}
            </button>
            <div
                className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-max px-3 py-1.5 text-sm font-medium text-white bg-dark rounded-md shadow-sm opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none z-10"
                role="tooltip"
            >
                {tab.label}
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-dark"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
