import { useGetAProduct } from "@/Hook/tanstackHook/consume"
import { Spinner } from "../../ui/spinner";
import DBViewProduct from "./DBViewProduct";

export default function DBViewProductBox({id}: {id: string}) {

  const {data: product, isLoading, error} = useGetAProduct(id)

  if (isLoading) return <Spinner />
  if (error) return <p>Error loading product</p>

  return (
    <div onClick={(e) => e.stopPropagation()} className="w-[max(350px,50%)] bg-white rounded-md">
      <DBViewProduct product={product} />
    </div>
  )
}
