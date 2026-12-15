import RecoveryMail from '@/components/ForgotPassComponent/recoveryMail'

function ForgotPassword() {
  return (
    <div className='w-full h-[90vh] grid place-items-center'>
        <div className='w-[clamp(350px,40vw,500px)]'>
            <RecoveryMail />
        </div>
    </div>
  )
}

export default ForgotPassword
