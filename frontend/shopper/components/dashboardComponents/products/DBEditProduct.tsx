import { User } from '@/types/user'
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
        <div className="basis-[25%] h-100px flex items-center gap-1">
            <Image
            src='/image/products/download.jpeg'
            width={50}
            height={50}
            alt="Picture of the author"
            // className="w-full h-full"
            />
            <p className='font-medium'>{product?.productName}</p>
        </div>
        <div className='w-full py-2.5 flex self-center'>
            <EditProduct product={product} />
        </div>
      </div>
    </div>
  )
}

