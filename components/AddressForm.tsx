import React, { useState } from 'react';
import type { Address } from '../types';

interface AddressFormProps {
  t: any;
  onBack: () => void;
  onSubmit: (address: Address) => void;
}

export const AddressForm: React.FC<AddressFormProps> = ({ t, onBack, onSubmit }) => {
  const [address, setAddress] = useState<Address>({
    street: '',
    city: '',
    postalCode: '',
    country: '',
  });
  const [errors, setErrors] = useState<Partial<Address>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAddress(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof Address]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Address> = {};
    if (!address.street.trim()) newErrors.street = 'Street is required';
    if (!address.city.trim()) newErrors.city = 'City is required';
    if (!address.postalCode.trim()) newErrors.postalCode = 'Postal code is required';
    if (!address.country.trim()) newErrors.country = 'Country is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSubmit(address);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-grow overflow-y-auto">
        <div>
            <label htmlFor="street" className="block text-sm font-medium text-gray-700">Street</label>
            <input
                type="text"
                id="street"
                name="street"
                value={address.street}
                onChange={handleChange}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm ${errors.street ? 'border-red-500' : 'border-gray-300'}`}
                aria-invalid={!!errors.street}
                aria-describedby="street-error"
            />
            {errors.street && <p id="street-error" className="mt-2 text-sm text-red-600">{errors.street}</p>}
        </div>
        <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700">City</label>
            <input
                type="text"
                id="city"
                name="city"
                value={address.city}
                onChange={handleChange}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm ${errors.city ? 'border-red-500' : 'border-gray-300'}`}
                aria-invalid={!!errors.city}
                aria-describedby="city-error"
            />
            {errors.city && <p id="city-error" className="mt-2 text-sm text-red-600">{errors.city}</p>}
        </div>
        <div>
            <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700">Postal Code</label>
            <input
                type="text"
                id="postalCode"
                name="postalCode"
                value={address.postalCode}
                onChange={handleChange}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm ${errors.postalCode ? 'border-red-500' : 'border-gray-300'}`}
                aria-invalid={!!errors.postalCode}
                aria-describedby="postalCode-error"
            />
            {errors.postalCode && <p id="postalCode-error" className="mt-2 text-sm text-red-600">{errors.postalCode}</p>}
        </div>
        <div>
            <label htmlFor="country" className="block text-sm font-medium text-gray-700">Country</label>
            <input
                type="text"
                id="country"
                name="country"
                value={address.country}
                onChange={handleChange}
                className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm ${errors.country ? 'border-red-500' : 'border-gray-300'}`}
                aria-invalid={!!errors.country}
                aria-describedby="country-error"
            />
            {errors.country && <p id="country-error" className="mt-2 text-sm text-red-600">{errors.country}</p>}
        </div>
        <div className="flex justify-between items-center pt-4 sticky bottom-0 bg-white py-4">
            <button
                type="button"
                onClick={onBack}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 transition-colors"
            >
                Back to Cart
            </button>
            <button
                type="submit"
                className="bg-primary text-white font-bold py-3 px-6 rounded-full transition-colors duration-300 hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
                Place Order
            </button>
        </div>
    </form>
  );
};
