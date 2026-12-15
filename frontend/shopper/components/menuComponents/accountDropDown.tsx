import { useState } from 'react'
import SignOutBtn from './menu/signOutBtn'
import Settings from './settings'

function AccountDropDown() {
    
  return (
    <div>
      <Settings />
      <SignOutBtn />
    </div>
  )
}

export default AccountDropDown
