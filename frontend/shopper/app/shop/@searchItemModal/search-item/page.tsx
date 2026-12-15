'use client'
import { ShoppingSearchBox } from "@/components/pagesUI/shopUI/shoppingSearchBox";
import { stopScroll } from "@/Hook/helperFunc";
import { useRouter } from "next/navigation";

export default function Page() {
  const router = useRouter()

  stopScroll()

  return(
    <div
    onClick={() => router.back()}
    className="fixed inset-0 z-50 flex justify-center bg-black/40 backdrop-blur-sm pt-5 animate-in fade-in duration-200">
      <ShoppingSearchBox />
    </div>
  )
}