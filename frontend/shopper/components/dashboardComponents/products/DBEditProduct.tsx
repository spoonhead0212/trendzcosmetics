import Image from 'next/image'
// import DeleteUser from './deleteUser'
import { useConfirmDelete } from '@/Hook/deleteUserModal'
import ConfirmDeleteModal from './confirmDeleteModal'
import DeleteProduct from './deleteProduct'
import EditProduct from './editProduct'
import { Product } from '@/types/items'

export default function DBEditProduct({ product }: { product?: Product }) {
  
    const {open} = useConfirmDelete()

  return (
    <div className='font-db-font p-5 rounded-md'>
      {open && product?.id && (
        <ConfirmDeleteModal id={product?.id} />
      )}
      <div className='w-full flex gap-2.5 flex-col'>
        <DeleteProduct />
        <div className="h-px bg-gray-400"></div>
        <div className='flex gap-10'>
          <div className="h-100px flex flex-col gap-3 w-1/2">
            <p className='font-medium'>{product?.productName}</p>
            {product?.image && (
              <div className='w-full h-full relative'>
                <Image
                src={product.image}
                fill
                loading="lazy"
                alt={`${product.productName}'s product picture`}
                className="object-cover"
               />
              </div>
            )}
          </div>
          <div className='w-1/2 py-2.5 flex self-center grow'>
              <EditProduct product={product} />
          </div>
        </div>
      </div>
    </div>
  )
}

