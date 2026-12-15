import { User } from '@/types/user'
import Image from 'next/image'

function AdminCard({user}: {user: User}) {
  return (
    <div className='bg-[#dee2e6] py-2 px-3 rounded-sm flex flex-col gap-1'>
      <div className='flex items-center gap-2'>
        <Image
        src={`/image/users/${user.photo}`}
        width={35}
        height={35}
        alt="Picture of the author"
        />
        <p className='text-xs text-[8px] text-[#adb5bd]'>{user.role}</p>
      </div>
      <p className='text-[10px] text-[#4361ee]'>{user.name}</p>
    </div>
  )
}

export default AdminCard
