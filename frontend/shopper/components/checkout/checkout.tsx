'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/Hook/tanstackHook/useCart';
import { useAddress } from '@/Hook/tanstackHook/useAddress';
import { useOrder } from '@/Hook/tanstackHook/useOrder';
import { initializePayment } from '@/api/payment/payment';

export function CheckoutFlow() {
  const { cart, isLoading: cartLoading } = useCart();
  const { addresses, isLoading: addressLoading } = useAddress();
  const { data: orders, createOrder, isCreatingOrder } = useOrder();
  // call cart, addresses, and createOrder hook
  
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [isSubmitting, setIsSubmitting] = useState(false);
  // save address, payment method and submit state

  const URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  const cartItems = cart?.cartItems || [];
  const subtotal = cart?.totalCartPrice || 0;
  const deliveryFee = subtotal > 0 ? 5.00 : 0;
  const taxes = subtotal > 0 ? 5.00 : 0;
  const finalPayment = subtotal > 0 ? subtotal + deliveryFee + taxes : 0;
  // calculate all necessary payment

  // Active address fallback
  const activeAddress =
    addresses?.find((a: any) => a._id === selectedAddressId) ||
    addresses?.find((a: any) => a.isDefault) ||
    addresses?.[0];
  // select address and it fallbacks

  const handleCheckout = async () => {
    
    if (!activeAddress) {
      alert('Please select a delivery address');
      return;
    }
    setIsSubmitting(true);
    // set submit state

    let orderId: string | undefined;

    if (paymentMethod === 'card') {
      // Reuse an existing unpaid card order if one already exists
      const existingUnpaidCardOrder = orders.find(
        (o) =>
          o.paymentMethod === 'card' &&
          o.paymentStatus !== 'paid' &&
          o.status !== 'cancelled'
      );
      orderId = existingUnpaidCardOrder?._id;
    }

    // Only create a new order if we don't already have one to pay for 
    try {
      // Only create a new order if we don't already have one to pay for
      if (!orderId) {
        const response = await createOrder({
          addressId: activeAddress._id,
          paymentMethod,
        });
        orderId = response?.data?.order?._id;
      }
      // create order and save the order created to response and collect the order id

      if (!orderId) {
        throw new Error('Order ID was not returned');
      }

      // 2. Cash on delivery doesn't need Paystack
      if (paymentMethod === 'cod') {
        alert('Order placed successfully!');
        return;
      }

      // 3. Initialize Paystack payment
      const payment = await initializePayment(orderId);
      
      // // this goes to the backend with the order id to send all necessary info to PS, create referal number, add the referal number to the order, convert order amount to kobo and also return payment status, and autorizationURL and reference

      if (!payment) {
        alert('Could not initialize payment');
        return
      }
      // 4. Redirect customer to Paystack
      window.location.href = payment?.data.authorizationUrl;
      // payment?.data.authorizationUrl comes back with the payment api return and used to redirect user to PS payment gateway
    } catch (err) {
      alert('Failed to place order. Try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

 const itemCount = cart?.cartItems?.length ?? 0;

if (itemCount === 0) {
  return (
    <div className="rounded-md border border-slate-200 py-10 px-10 mt-10">
      <p className="text-xs text-slate-500">
        Your cart is currently empty. Add product to your cart before checkout
      </p>
    </div>
  );
}

  if (cartLoading || addressLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center font-unbounded text-xs tracking-widest text-slate-400 uppercase">
        Loading Checkout...
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-6xl mx-auto px-4 text-slate-900 font-unbounded py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Section: Items, Addresses & Payment */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Header */}
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-sm font-bold tracking-tight uppercase">
              Checkout <span className="text-xs font-light text-slate-400 ml-1">({cartItems.length} Items)</span>
            </h1>
          </div>

          {/* 1. Saved Addresses Section */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              1. Delivery Address
            </h2>

            {addresses && addresses.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const isSelected = activeAddress?._id === addr._id;
                  return (
                    <div
                      key={addr._id}
                      onClick={() => setSelectedAddressId(addr._id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                        isSelected 
                          ? 'border-slate-900 bg-slate-900/2' 
                          : 'border-slate-200 bg-[#F8F9FA] hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-900">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="text-[8px] uppercase tracking-wider bg-slate-900 text-white px-1.5 py-0.5 rounded">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-light text-slate-600">
                        {addr.street}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div>
                <p className={`text-slim font-light ${!addresses?.length ? 'text-red-500' : 'text-slate-400'}`}>No saved addresses found. Please add one in your account settings.  
                </p>
                <Link className='text-indigo-700 text-slim' href="/profile">click here to go to account setting</Link>
              </div>
              
            )}
          </div>

          {/* 2. Cart Items List */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              2. Review Items
            </h2>

            <div className="space-y-4">
              {cartItems.map((item, index) => {
                const productObj = typeof item.product === 'object' ? item.product : null;
                const productName = productObj?.productName || 'Product Item';
                const productImage = productObj?.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80';

                return (
                  <div 
                    key={item._id || index}
                    className="p-4 rounded-2xl border border-slate-100 bg-[#F8F9FA] flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 bg-white rounded-xl overflow-hidden shrink-0 border border-slate-200">
                        <Image
                          src={`${URL}${productImage}`}
                          alt={productName}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-xs font-bold text-slate-900 truncate max-w-50 sm:max-w-xs">
                          {productName}
                        </h3>
                        <p className="text-[10px] text-slate-500 font-light">Qty: {item.quantity}</p>
                      </div>
                    </div>

                    <div className="text-xs font-bold text-slate-900">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Payment Method */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              3. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${paymentMethod === 'card' ? 'border-slate-900 bg-slate-900/2' : 'border-slate-200 bg-[#F8F9FA]'}`}>
                <div className="flex items-center gap-3">
                  <input 
                    type="radio" 
                    name="payment" 
                    checked={paymentMethod === 'card'} 
                    onChange={() => setPaymentMethod('card')}
                    className="accent-slate-900" 
                  />
                  <span className="text-xs font-bold text-slate-900">Card Payment</span>
                </div>
              </label>

              <label className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${paymentMethod === 'cod' ? 'border-slate-900 bg-slate-900/2' : 'border-slate-200 bg-[#F8F9FA]'}`}>
                <div className="flex items-center gap-3">
                  <input 
                    type="radio" 
                    name="payment" 
                    checked={paymentMethod === 'cod'} 
                    onChange={() => setPaymentMethod('cod')}
                    className="accent-slate-900" 
                  />
                  <span className="text-xs font-bold text-slate-900">Cash on Delivery</span>
                </div>
              </label>
            </div>
          </div>

        </div>

        {/* Right Section: Order Summary Box */}
        <div className="lg:col-span-4">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6 sticky top-8">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-900">
              Summary
            </h2>

            <div className="space-y-4 text-xs font-light text-slate-600 divide-y divide-slate-100">
              <div className="flex justify-between pt-3">
                <span className="font-light">Sub total</span>
                <span className="font-bold text-slate-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-3">
                <span className="font-light">Est. Delivery</span>
                <span className="font-bold text-slate-900">${deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-3">
                <span className="font-light">Taxes</span>
                <span className="font-bold text-slate-900">+${taxes.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-3 text-sm font-bold text-slate-900">
                <span>Final payment</span>
                <span>${finalPayment.toFixed(2)}</span>
              </div>
            </div>

            <button 
              onClick={handleCheckout}
              disabled={isSubmitting || cartItems.length === 0 || !activeAddress}
              className="w-full py-4 bg-slate-900 text-white text-[10px] font-bold tracking-[0.2em] uppercase rounded-xl hover:bg-black transition-all shadow-xl shadow-slate-900/10 disabled:opacity-50 cursor-pointer"
            >
              {isCreatingOrder ? 'Processing Order...' : 'Complete Order'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}