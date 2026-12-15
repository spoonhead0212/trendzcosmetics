import Image from 'next/image'
import { User as UserType } from '@/types/user'
import { User } from '@/types/user'

type UserProps = {
    user?: UserType | null;
}  

function UserCard({ user }: UserProps) {
  if (!user) {
    <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse" />
  }

  return (
    <div className='border border-trendz-sky-blue flex justify-between align-middle p-2 rounded-xl'>
      <div>
        <p className='text-black font-medium bold text-4'>{user?.name}</p>
        <p className='text-trendz-light-black text-trendz-reg-font-size'>{user?.email}</p>
      </div>
      <div>
        <Image
          src={
            user?.photo
              ? `/image/users/${user.photo}`
              : "/image/users/default.jpg"
          }
          alt={user?.name ?? "User"}
          width={40}
          height={40}
        />
      </div>
    </div>
  )
}

export default UserCard
