import { User } from '@/types/user'
import Image from 'next/image'
import EditUser from './editUser'
import DeleteUser from './deleteUser'
import ConfirmDeleteModal from './confirmDeleteModal'
import { useConfirmDelete } from '@/Hook/deleteUserModal'

export default function DBEditUser({ user }: { user?: User }) {
  
    const {open} = useConfirmDelete()

  return (
    <div className='font-db-font p-5 rounded-md'>
      {open && user?.id && (
        <ConfirmDeleteModal id={user.id} />
      )}
      <div className='w-full flex gap-2.5 flex-col'>
        <DeleteUser />
        <div className="h-px bg-gray-400"></div>
        <div className="basis-[25%] h-100px flex items-center gap-1">
            <Image
            src={`/image/users/${user?.photo}`}
            width={50}
            height={50}
            alt="Picture of the author"
            // className="w-full h-full"
            />
            <p className='font-medium'>{user?.name}</p>
        </div>
        <div className='w-full py-2.5 flex self-center'>
            <EditUser user={user} />
        </div>
      </div>
    </div>
  )
}

