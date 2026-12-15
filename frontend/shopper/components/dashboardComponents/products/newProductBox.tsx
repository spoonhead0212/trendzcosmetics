import React from 'react'
import AddNewProduct from './addNewProduct'

export default function NewProductBox() {
  return (
    <div onClick={(e) => e.stopPropagation()} className="w-[max(350px,45%)] bg-white rounded-md p-12">
        <AddNewProduct />
    </div>
  )
}

