import { useGetAUser } from "@/Hook/tanstackHook/consume"
import { Spinner } from "../../ui/spinner";
import DBViewUser from "./DBViewUser";

export default function DBViewUserBox({id}: {id: string}) {

  const {data: user, isLoading, error} = useGetAUser(id)

  if (isLoading) return <Spinner />
  if (error) return <p>Error loading user</p>


  return (
    <div onClick={(e) => e.stopPropagation()} className="w-[max(350px,45%)] bg-white rounded-md">
      <DBViewUser user={user} />
    </div>
  )
}
