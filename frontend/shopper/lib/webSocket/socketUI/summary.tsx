import { useGetAllProducts, useGetAllUsers } from "@/Hook/tanstackHook/consume";
import { useEffect, useState } from "react";
import { socket } from "@/lib/webSocket/socket";

export default function Summary() {
    const {data: users} = useGetAllUsers()
    const {data: items} = useGetAllProducts()
    const [onlineUsers, setOnlineUsers] = useState(0);

    useEffect(() => {
        const handleOnlineUsers = (count: number) => {
        setOnlineUsers(count);
        };

        socket.on("onlineUsers", handleOnlineUsers);

        return () => {
        socket.off("onlineUsers", handleOnlineUsers);
        };
    }, []);

    const totalUser = users?.total
    const totalProduct = items?.total
    
    return (
        <div className="flex gap-5 mb-5 text-[10px] font-db-font">
            <div className="flex gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                Users
                <p className="text-blue-700 font-bold">{totalUser}</p>
            </div>
            <div className="flex gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                Product
                <p className="text-[#f49f0a] font-bold">{totalProduct}</p>
            </div>
            <div className="flex gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                Online users
                <p className="text-[#f72585] font-bold">{onlineUsers}</p>
            </div>
        </div>
    )
}

