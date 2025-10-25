
import React, { useState, useEffect } from 'react';
import type { CartItem, Language, Currency, Address } from '../types';
import { AddressForm } from './AddressForm';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveItem: (cartId: string) => void;
  onCheckout: (address: Address) => void;
  language: Language;
  currency: Currency;
  locale: string;
  t: any;
}

const formatCurrency = (amount: number, currency: Currency, locale: string) => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency.toUpperCase(),
  }).format(amount);
};

const CloseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const TrashIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.124-2.033-2.124H8.033c-1.124 0-2.033.944-2.033 2.124v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
);

const Spinner: React.FC = () => (
  <svg className="animate-spin h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);


export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, cartItems, onRemoveItem, onCheckout, language, currency, locale, t }) => {
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'confirm' | 'address' | 'processing'>('cart');
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set());
  const [isDrawerVisible, setIsDrawerVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Use a short timeout to allow the drawer to slide in before items animate
      const timer = setTimeout(() => setIsDrawerVisible(true), 100);
      return () => clearTimeout(timer);
    } else {
      setIsDrawerVisible(false);
      // Reset checkout step when drawer is closed
      const timer = setTimeout(() => setCheckoutStep('cart'), 300); // After transition
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleRemove = (cartId: string) => {
    setRemovingItems(prev => new Set(prev).add(cartId));
    setTimeout(() => {
        onRemoveItem(cartId);
        // Clean up the removing item from state after it has been removed from parent
        setRemovingItems(prev => {
            const newSet = new Set(prev);
            newSet.delete(cartId);
            return newSet;
        });
    }, 500); // Must match animation duration
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.price[currency], 0);

  const handlePlaceOrder = (address: Address) => {
    setCheckoutStep('processing');
    setTimeout(() => {
      onCheckout(address);
      setCheckoutStep('cart'); // Reset for next time
      onClose();
      alert(`${t.checkoutSuccessTitle}\n${t.checkoutSuccessMessage}`);
    }, 1500);
  };

  const handleConfirmCheckout = () => {
    setCheckoutStep('address');
  };
  
  const renderContent = () => {
    switch (checkoutStep) {
      case 'address':
        return <AddressForm t={t} onBack={() => setCheckoutStep('cart')} onSubmit={handlePlaceOrder} />;
      case 'cart':
      default:
        return cartItems.length === 0 ? (
          <div className="flex-grow flex items-center justify-center">
            <p className="text-gray-500 text-lg">{t.cartEmpty}</p>
          </div>
        ) : (
          <div className="flex-grow overflow-y-auto p-6 space-y-4">
            {cartItems.map((item, index) => {
              const isRemoving = removingItems.has(item.cartId);
              return (
                <div
                  key={item.cartId}
                  className={`
                    flex items-start space-x-4 p-3 bg-gray-50 rounded-lg 
                    transition-all duration-500 ease-in-out
                    ${isDrawerVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}
                    ${isRemoving ? '!opacity-0 !-translate-x-full max-h-0 !p-0 !m-0 overflow-hidden' : 'h-24'}
                  `}
                  style={{ transitionDelay: `${index * 75}ms` }}
                >
                  <img src={item.imageUrl} alt={item.name[language]} className="w-20 h-20 object-cover rounded-md" />
                  <div className="flex-grow">
                    <h4 className="font-semibold text-gray-800">{item.name[language]}</h4>
                    {item.bookingDate && item.bookingTime && (() => {
                      const date = new Date(item.bookingDate);
                      const [hours, minutes] = item.bookingTime.split(':');
                      date.setHours(parseInt(hours, 10), parseInt(minutes, 10));
                      return <p className="text-sm text-gray-500">{t.bookingDateTime}: {date.toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                    })()}
                    <p className="font-bold text-primary mt-1">{formatCurrency(item.price[currency], currency, locale)}</p>
                  </div>
                  <button onClick={() => handleRemove(item.cartId)} className="text-red-500 hover:text-red-700 p-1">
                    <TrashIcon className="w-5 h-5"/>
                  </button>
                </div>
              );
            })}
          </div>
        );
    }
  };


  return (
    <>
      <div className={`fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose} />
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full relative">
          <div className="flex justify-between items-center p-6 border-b">
            <h2 className="text-2xl font-bold text-primary">{checkoutStep === 'address' ? 'Delivery Address' : t.cartTitle}</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-800"><CloseIcon className="w-7 h-7"/></button>
          </div>

          {renderContent()}

          {cartItems.length > 0 && checkoutStep === 'cart' && (
            <div className="p-6 border-t mt-auto">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-medium text-gray-600">{t.subtotal}:</span>
                <span className="text-xl font-bold text-dark">{formatCurrency(subtotal, currency, locale)}</span>
              </div>
              <button
                onClick={() => setCheckoutStep('confirm')}
                disabled={cartItems.length === 0}
                className="w-full bg-primary text-white font-bold py-3 px-4 rounded-full transition-colors duration-300 hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:bg-gray-400"
              >
                {t.checkout}
              </button>
            </div>
          )}
          
          {checkoutStep === 'processing' && (
            <div className="absolute inset-0 bg-primary bg-opacity-80 flex flex-col justify-center items-center z-10">
              <Spinner />
              <p className="text-white text-lg font-semibold mt-4">Processing your order...</p>
            </div>
          )}
        </div>
      </div>
      
      {checkoutStep === 'confirm' && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-[60] flex justify-center items-center p-4" onClick={() => setCheckoutStep('cart')}>
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-medium text-gray-900 mb-4">{t.confirmOrder}</h3>
            <p className="text-sm text-gray-600 mb-6">{t.confirmOrderMessage}</p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setCheckoutStep('cart')}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 transition-colors"
              >
                {t.cancel}
              </button>
              <button
                onClick={handleConfirmCheckout}
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
              >
                {t.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
