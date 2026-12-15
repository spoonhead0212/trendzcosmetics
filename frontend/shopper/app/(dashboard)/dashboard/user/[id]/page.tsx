'use client'
import DBViewUserBox from "@/components/dashboardComponents/users/DBViewUserBox";
import { use } from "react";

export default function Page({params}: {params: Promise<{ id: string }>}) {
  const {id} = use(params)
  return (
    <div className="h-screen grid place-items-center">
      <DBViewUserBox id={id}/>
    </div>
  )
}


