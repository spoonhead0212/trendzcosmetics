import { useGetAProduct } from "@/Hook/tanstackHook/consume"
import { Spinner } from "../../ui/spinner";
import DBEditProduct from "./DBEditProduct";

export default function DBEditProductBox({id}: {id: string}) {

  const {data: product, isLoading, error} = useGetAProduct(id)

  if (isLoading) return <Spinner />
  if (error) return <p>Error loading product</p>


  return (
    <div onClick={(e) => e.stopPropagation()} className="w-[max(350px,45%)] bg-white rounded-md px-3">
      <DBEditProduct product={product} />
    </div>
  )
}