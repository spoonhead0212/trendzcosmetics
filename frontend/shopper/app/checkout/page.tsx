import { CheckoutFlow } from '@/components/checkout/checkout'
import { useCart } from '@/Hook/tanstackHook/useCart'
import React from 'react'

export default function Page() {

  return (
    <div className='flex justify-center align-middle'>
      <CheckoutFlow/>
    </div>
  )
}

