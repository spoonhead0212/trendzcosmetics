'use client'
import { useState } from "react"
// import { tabs } from "@/build/overview"
import { tabs } from "@/dashboardTab/overview";
import { useUser } from "@/Hook/tanstackHook/consume";
import AdminCard from "./adminCard";
import Summary from "../../lib/webSocket/socketUI/summary";


function Dashboard() {
    const { data: user} = useUser();
    const [activeTab, setActiveTab] = useState('users')

    // const  ActiveComponent = [...tabs, ...tabsI].find(
    const ActiveTabData = tabs.find(
      (tab) =>  tab.id === activeTab
    )

    const ActiveComponent = ActiveTabData?.component;

  return (
    <div className="flex flex-col max-w-screen min-h-[calc(100vh-48px)] bg-[#DCDCDC] relative">
      <div>
      </div>
      <div className="h-full flex grow gap-4 border p-4">
        <aside className="basis-[20%] py-4 bg-white rounded-sm flex flex-col gap-2">
            <div className="min-h-full flex flex-col justify-between ">
               <div>
                <h1 className="text-trendz-light-black pb-4 pt-2 font-db-font font-semibold text-db-reg-font pl-7.5">Read</h1>
                {tabs.map((tab) => (
                <div
                className=''
                 key={tab.id}>
                    <button
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 py-2 pl-7 text-left text-db-reg-font w-full font-db-font text-black rounded-xs hover:cursor-pointer hover:bg-trendz-sky-blue ${activeTab === tab.id
                      ? ' border-l-4 border-amber-500 font-medium'
                      : null}`}
                    >
                      <tab.icon className="text-amber-500 font-semibold" size={15} />
                      {tab.label}
                    </button>
                    
                </div>
                ))}
              </div>
              <div className="px-3">
                {user && <AdminCard user={user} />}
              </div>
            </div>
        </aside>
        {/* CONTENTS */}
        <div className="grow">
            
            <div className="h-full bg-white rounded-sm p-4">
              <Summary />
                {ActiveComponent && <ActiveComponent />}
            </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
