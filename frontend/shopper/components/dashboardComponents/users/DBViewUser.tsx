import { User } from '@/types/user'
import Image from 'next/image'
import { InfiniteSlider } from '../../globalComponent/infiniteSlider'
import DBModalReview from './DBModalReview'

export default function DBViewUser({ user }: { user?: User }) {
  return (
    <div className='font-db-font p-5'>
      <div className='w-full flex gap-2.5'>
        <div className="basis-[25%] h-100px">
            <Image
            src={`/image/users/${user?.photo}`}
            width={500}
            height={500}
            alt="Picture of the author"
            className="w-full h-full"
            />
        </div>
        <div className='grow py-2.5 flex self-center'>
            <div  className='w-fit'>
                <h2 className='text-2xl font-medium'>{user?.name}</h2>
                <div className='h-px bg-[#ced4da] my-1.5'></div>
                <ul>
                    <li className='text-[#212529]'>{`Role: ${user?.role}`}</li>
                    <li className='text-[#212529]'>{`Mail: ${user?.email}`}</li>
                    <li className='text-[#212529]'>{`Created at: ${new Date(user?.createdAt ?? '').toLocaleDateString('en-NG', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                    })}`}</li>
                    <li className='text-[#212529]'>{`Last Updated: ${new Date(user?.updatedAt ?? '').toLocaleDateString('en-NG', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                    })}`}</li>
                </ul>
            </div>
        </div>
      </div>
      <div className='mt-5'>
        <InfiniteSlider>
            {user?.reviews.map((card) => (
                <DBModalReview key={card.id} card={card} />
            ))}
        </InfiniteSlider>
      </div>
    </div>
  )
}

