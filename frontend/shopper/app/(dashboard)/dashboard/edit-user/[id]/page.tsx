'use client'
import DBEditUserBox from "@/components/dashboardComponents/users/DBEditUserBox";
import { use } from "react";

export default function Page({params}: {params: Promise<{ id: string }>}) {
  const {id} = use(params)
  return (
    <div className="h-screen grid place-items-center">
      <DBEditUserBox id={id}/>
    </div>
  )
}
