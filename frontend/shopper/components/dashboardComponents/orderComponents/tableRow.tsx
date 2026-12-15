import { Order } from '@/types/order';
import { Ellipsis } from 'lucide-react';
import { ActionBtn } from './actionBtn';

type TableRowProps = {
    order: Order
    isOpen: boolean
    onToggle: () => void
}

export function TableRow({ order, isOpen, onToggle }: TableRowProps) {
    const URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  return (
    <tr className="text-black text-[11px]" key={order._id}>
        <td className="p-2">{order?._id}</td>
        <td>
         {order.user?.name}
        </td>
        <td className="p-2">{`₦${order?.totalPrice.toFixed(2)}`}</td>
        <td className="p-2">{order?.paymentMethod}</td>
        <td className="p-2">{order?.paymentStatus}</td>
        <td className="p-2 text-[#7209b7]">{order?.status}</td>
        <td className="p-2 text-[#f08700]">
            {new Date(order?.createdAt).toLocaleDateString('en-NG', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })}
        </td>
        <td className="p-2 text-[#3a0ca3]">
            {new Date(order.updatedAt).toLocaleDateString('en-NG', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })}
        </td>
        <td className="p-2 text-[#3a0ca3]">
            {new Date(order?.paidAt).toLocaleDateString('en-NG', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })}
        </td>
        <td className="p-2 relative">
            <ActionBtn id={order?._id} optionBtn={isOpen} />

            <Ellipsis
            onClick={onToggle}
            className="text-db-btn-clr text-xs cursor-pointer"
            />
        </td>
    </tr>
  )
}

