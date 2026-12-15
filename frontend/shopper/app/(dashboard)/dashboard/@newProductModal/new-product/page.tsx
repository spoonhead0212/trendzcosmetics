'use client'
import NewProductBox from "@/components/dashboardComponents/products/newProductBox";
import { stopScroll } from "@/Hook/helperFunc";
import { useRouter } from "next/navigation";
import { use } from "react";

export default function Page() {
  const router = useRouter()

  stopScroll()

  return(
    <div
    onClick={() => router.back()}
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
        <NewProductBox />
    </div>
  )
}