'use client'
import style from './style.module.css'
import { motion } from "motion/react"
import LoginForm from '@/components/loginComponents/formWrapper/loginForm'
import SignUpForm from '@/components/loginComponents/register/signUpForm'
import { useSwitch } from '@/Hook/useHooks'

function FormWrapper() {

  const {move, signIn, register} = useSwitch()

  return (
    // <div className={style.wrapper} ''>
    <div className='w-[clamp(350px,40vw,500px)] overflow-hidden bg-trend-light-blue'>
        <div className={`${style.btnWrap} ${move === 'signIn' ? style.signIn : style.register}`}>
          <button
          // className={move === 'signIn' ? style.activeForm : undefined}
           onClick={signIn}>Sign in</button>
          <div className='min-h-full w-0.75 bg-trendz-light-black'></div>
          <button 
          // className={move === 'register' ? style.activeForm : undefined}
          onClick={register}>Register</button>
        </div>
        <motion.div 
        initial={{x: 0}}
        animate={{x: move === 'register' ? '-100%' : 0}}
        className='flex items-center'>
          <LoginForm />
          <SignUpForm />
        </motion.div>
      </div>
  )
}

export default FormWrapper
