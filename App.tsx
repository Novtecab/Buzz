
import React, { useState, useMemo, useRef } from 'react';
import { Header } from './components/Header';
import { CategoryTabs } from './components/CategoryTabs';
import { ServiceGrid } from './components/ServiceGrid';
import { ServiceModal } from './components/ServiceModal';
import { CartDrawer } from './components/CartDrawer';
import { FlyingImage } from './components/FlyingImage';
import { translations, servicesAndProducts } from './constants';
import type { Language, Location, Item, CartItem, Category, Address } from './types';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('en');
  const [location, setLocation] = useState<Location>('se');
  const [activeCategory, setActiveCategory] = useState<Category>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [flyingImage, setFlyingImage] = useState<{ src: string, rect: DOMRect } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const cartIconRef = useRef<HTMLButtonElement>(null);

  const t = useMemo(() => translations[language], [language]);
  
  const triggerFlyAnimation = (imageElement: HTMLImageElement | null) => {
    if (imageElement && cartIconRef.current) {
      const rect = imageElement.getBoundingClientRect();
      setFlyingImage({ src: imageElement.src, rect });
      setTimeout(() => {
        setFlyingImage(null);
      }, 600); // Animation duration
    }
  };

  const addToCart = (item: CartItem) => {
    setCart((prevCart) => [...prevCart, { ...item, cartId: Date.now().toString() }]);
    setSelectedItem(null);
    setIsCartOpen(true);
  };

  const removeFromCart = (cartId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.cartId !== cartId));
  };

  const clearCart = (address: Address) => {
    console.log('Order placed for address:', address);
    setCart([]);
  }

  const handleCardAction = (item: Item, imageElement: HTMLImageElement) => {
    if (item.type === 'product') {
      triggerFlyAnimation(imageElement);
      addToCart({ ...item, cartId: '' /* placeholder */ });
    } else {
      setSelectedItem(item);
    }
  };
  
  const handleModalAddToCart = (item: CartItem, imageElement: HTMLImageElement | null) => {
    triggerFlyAnimation(imageElement);
    addToCart(item);
  }

  const handleCategoryChange = (category: Category) => {
    if (category === activeCategory) return;
    setIsLoading(true);
    setActiveCategory(category);
    // Simulate network latency for loading new category
    setTimeout(() => {
      setIsLoading(false);
    }, 500);
  };

  const filteredItems = useMemo(
    () => servicesAndProducts
      .filter((item) => item.category === activeCategory)
      .filter((item) => item.name[language].toLowerCase().includes(searchTerm.toLowerCase())),
    [activeCategory, language, searchTerm]
  );
  
  const currency = useMemo(() => (location === 'se' ? 'sek' : 'pkr'), [location]);
  const locale = useMemo(() => (location === 'se' ? 'sv-SE' : 'en-PK'), [location]);

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-dark flex flex-col">
      <Header
        ref={cartIconRef}
        language={language}
        setLanguage={setLanguage}
        location={location}
        setLocation={setLocation}
        cartCount={cart.length}
        onCartClick={() => setIsCartOpen(true)}
        searchTerm={searchTerm}
        onSearchChange={(e) => setSearchTerm(e.target.value)}
        t={t}
      />
      <main className="container mx-auto px-4 py-8 flex-grow">
        <CategoryTabs
          activeCategory={activeCategory}
          setActiveCategory={handleCategoryChange}
          t={t}
        />
        <ServiceGrid
          items={filteredItems}
          onCardAction={handleCardAction}
          language={language}
          currency={currency}
          locale={locale}
          t={t}
          loading={isLoading}
        />
      </main>
      
      {selectedItem && (
        <ServiceModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onAddToCart={handleModalAddToCart}
          language={language}
          currency={currency}
          locale={locale}
          t={t}
        />
      )}

      {flyingImage && cartIconRef.current && (
        <FlyingImage 
          src={flyingImage.src}
          startRect={flyingImage.rect}
          endRect={cartIconRef.current.getBoundingClientRect()}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onRemoveItem={removeFromCart}
        onCheckout={clearCart}
        language={language}
        currency={currency}
        locale={locale}
        t={t}
      />
       <footer className="bg-dark text-white p-8">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div>
            <h3 className="text-2xl font-bold text-primary mb-4">{t.title}</h3>
            <p className="text-gray-400">&copy; 2024 Buzz. {t.footerText}</p>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4">{t.contactUs}</h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href="mailto:novtec.x.ab@gmail.com" className="hover:text-secondary transition-colors inline-flex items-center justify-center md:justify-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>novtec.x.ab@gmail.com</span>
                </a>
              </li>
              <li>
                <a href="tel:+46731442276" className="hover:text-secondary transition-colors inline-flex items-center justify-center md:justify-start">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>+46 731 442 276</span>
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-bold mb-4">{t.address}</h3>
            <address className="text-gray-400 not-italic flex items-start justify-center md:justify-start">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Technopolis Kista</span>
            </address>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
