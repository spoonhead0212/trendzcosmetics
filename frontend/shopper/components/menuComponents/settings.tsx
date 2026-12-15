

function Settings() {
  const manage = ['Manage Profile', 'Manage Password', 'Set Address']
  
  return (
    <div className='border border-trendz-sky-blue flex justify-between align-middle p-2 rounded-xl my-2'>
      <ul className=''>
        {manage.map((val, i) => (
            <li key={i}>
                <button
                 className='text-trendz-reg-font-size text-black p-3 hover:bg-trendz-sky-blue rounded-lg cursor-pointer'>{val}</button>
            </li>
        ))}
      </ul>
    </div>
  )
}

export default Settings
