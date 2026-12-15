'use client'
import { use } from "react"
import { useRouter } from 'next/navigation'
import { stopScroll } from "@/Hook/helperFunc"
import { ProductDetailView } from "@/components/pagesUI/shopUI/productDetailView"

export default function Page({params}: {params: Promise<{ id: string }>}) {
    const {id} = use(params)
    
    // const router = useRouter()
    
    return(
        <div
        className="flex items-center justify-center p-4 animate-in fade-in duration-200">
            <ProductDetailView id={id} />
        </div>
    )
}