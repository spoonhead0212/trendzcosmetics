import React from 'react'

export function UserSub({option}: {option: boolean}) {
    if (!option) return null
  return (
    <div className='text-shadow-fuchsia-800'>
      Kai
    </div>
  )
}


