import { Ellipsis } from 'lucide-react';
import Image from 'next/image';
import { Product } from '@/types/items';
import { ActionBtn } from './actionBtn';

type TableRowProps = {
    product: Product
    isOpen: boolean
    onToggle: () => void
}

export function TableRow({ product, isOpen, onToggle }: TableRowProps) {
    const URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  return (
    <tr className="text-black text-[11px]" key={product.id}>
        <td className="p-2 font-medium">
            <div className="flex gap-3 items-center">
                <Image
                crossOrigin="anonymous"
                src={`${URL}${product?.image}`}
                width={25}
                height={25}
                alt={`${product?.productName}'s profile picture`}
                />
                {product?.productName}
            </div>
        </td>
        <td className="p-2">{product?._id}</td>
        <td className="p-2">{product?.category}</td>
        <td className="p-2">{product?.price}</td>
        <td className="p-2">{product?.ratingAverage}</td>
        <td className="p-2 text-[#f08700]">
            {new Date(product?.createdAt).toLocaleDateString('en-NG', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })}
        </td>
        <td className="p-2 text-[#3a0ca3]">
        {new Date(product?.updatedAt).toLocaleDateString('en-NG', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })}
        </td>
        <td className="p-2 relative">
            <ActionBtn id={product?._id} optionBtn={isOpen} />

            <Ellipsis
            onClick={onToggle}
            className="text-db-btn-clr text-xs cursor-pointer"
            />
        </td>
    </tr>
  )
}

