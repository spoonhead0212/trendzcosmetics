'use client'
import NewPassword from '@/components/ForgotPassComponent/newPassword'
import { useParams } from 'next/navigation'

function ResetPassword() {

  const params = useParams()
  const token = params.token as string

  return (
    <div className='w-full h-[90vh] grid place-items-center'>
        <div className='w-[clamp(350px,40vw,500px)]'>
            <NewPassword token={token}/>
        </div>
    </div>
  )
}

export default ResetPassword

