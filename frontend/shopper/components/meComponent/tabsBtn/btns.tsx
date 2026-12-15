'use client'
import Link from 'next/link'

type BtnsProps = {
  setPage: React.Dispatch<React.SetStateAction<string>>;
};



function Btns({setPage}: BtnsProps) {
  const tabs = ['Update Profile', 'Password Management', 'Logout']
  const switches = (x: string) => {
      if(x !== 'Logout') {
        setPage(x)
      }
  }
  return (
    <div>
        <ul>
            {tabs.map((tab, i) => (
            <li key={i}>
                <button
                 className='text-blue-900 cursor-pointer'
                 onClick={() => switches(tab)}
                 >
                    {tab}
                </button>
            </li>
        ))}
        </ul>
         {/* <button type="button" className='text-blue-500' onClick={() => setPage('profile')}>
            Profile
        </button>

        <button type="button" className='text-blue-500' onClick={() => setPage('password')}>
            Password
        </button> */}
    </div>
  )
}

export default Btns
