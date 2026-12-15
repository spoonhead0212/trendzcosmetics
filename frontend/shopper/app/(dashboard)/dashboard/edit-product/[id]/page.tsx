'use client'
import DBEditProductBox from "@/components/dashboardComponents/products/DBEditProductBox";
import { use } from "react";

export default function Page({params}: {params: Promise<{ id: string }>}) {
  const {id} = use(params)
  return (
    <div className="h-screen grid place-items-center">
      <DBEditProductBox id={id}/>
    </div>
  )
}
