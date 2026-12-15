'use client'
import { use } from "react"
import { useRouter } from 'next/navigation'
import DBEditProductBox from "@/components/dashboardComponents/products/DBEditProductBox"
import { stopScroll } from "@/Hook/helperFunc"

export default function Page({params}: {params: Promise<{ id: string }>}) {
    const {id} = use(params)

    const router = useRouter()

    stopScroll()
    
    return(
        <div
        onClick={() => router.back()}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <DBEditProductBox id={id} />
        </div>
    )
}