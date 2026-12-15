'use client'
import DBViewProductBox from "@/components/dashboardComponents/products/DBViewProductBox";
import { use } from "react";

export default function Page({params}: {params: Promise<{ id: string }>}) {
  const {id} = use(params)
  return (
    <div className="h-screen grid place-items-center">
      <DBViewProductBox id={id}/>
    </div>
  )
}


