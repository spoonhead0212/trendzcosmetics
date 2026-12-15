
import { Ellipsis } from 'lucide-react';
import { ActionBtn } from "./users/actionBtn";
import { User } from '@/types/user';
import Image from 'next/image';

type TableRowProps = {
    user: User
    isOpen: boolean
    onToggle: () => void
}

export function TableRow({ user, isOpen, onToggle }: TableRowProps) {

  return (
    <tr className="text-black text-[11px]" key={user.id}>
        <td className="p-2 font-medium">
            <div className="flex gap-1 items-center">
                <Image
                src={`/image/users/${user.photo}`}
                width={25}
                height={25}
                alt={`${user?.name}'s profile picture`}/>
                {user.name}
            </div>
            </td>
            <td className="p-2">{user._id}</td>
            <td className="p-2">{user.email}</td>
            <td className={`p-2 ${user.role === 'admin' ? 'text-[#f72585]' : 'text-[#4361ee]'}`}>{user.role}</td>
            <td className="p-2 text-[#f08700]">
            {new Date(user.createdAt).toLocaleDateString('en-NG', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })}
        </td>
        <td className="p-2 text-[#3a0ca3]">
            {new Date(user.updatedAt).toLocaleDateString('en-NG', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })}
        </td>
        <td className="p-2 relative">
            <ActionBtn id={user._id} optionBtn={isOpen} />

            <Ellipsis
            onClick={onToggle}
            className="text-db-btn-clr text-xs cursor-pointer"
            />
        </td>
    </tr>
  )
}

