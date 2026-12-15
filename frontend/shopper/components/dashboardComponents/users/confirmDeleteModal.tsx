import { useConfirmDelete } from "@/Hook/deleteUserModal"
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteUser } from "@/api/usersApi/api";
import { toast } from "sonner";

export default function ConfirmDeleteModal({ id }: {id: string}) {
    const {open, setOpen} = useConfirmDelete()

    const queryClient = useQueryClient();

    const { mutate, isPending } = useMutation({
        mutationFn: () => deleteUser(id),

        onSuccess: () => {
           toast.success('You have successfully deleted this user');
           queryClient.invalidateQueries({ queryKey: ["products"] }); //TRIGGER WHEN YOU NOTICE ANY CHANGE
        },

        onError: () => {
            toast.error('Unable to delete user')
        },
    });

    // const handleDelete = () => {
    //     mutate();
    // };
    

    if (!open) return null;
    
    return (
        <div onClick={() => setOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div onClick={(e) => e.stopPropagation()} className="w-[max(350px,30%)] bg-white rounded-md px-3">
                <div className="bg-white px-4 pb-4 pt-5">
        
                    {/* Icon */}
                    <div className="mx-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-100">
                    <svg
                        className="h-6 w-6 text-red-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                    >
                        <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.949 3.374h14.708c1.732 0 2.815-1.874 1.949-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.008v.008H12v-.008Z"
                        />
                    </svg>
                    </div>

                    {/* Content */}
                    <div className="mt-3 text-center">
                    <h3 className="text-base font-semibold leading-6 text-gray-900">
                        Deactivate account?
                    </h3>

                    <p className="mt-2 text-sm leading-5 text-gray-500">
                        Are you sure you want to deactivate this user? This action cannot
                        be reversed later.
                    </p>
                    </div>
                </div>

                {/* Actions */}
                <div className="mx-4 mb-3 mt-3 bg-gray-50">
                    <button
                    onClick={() => mutate()}
                    disabled={isPending}
                    type="button"
                    className="inline-flex w-full justify-center rounded-md border border-transparent bg-red-600 px-4 py-2 text-base font-medium leading-6 text-white shadow-sm cursor-pointer hover:bg-red-700"
                    >
                    {isPending ? "Deleting..." : "Delete"}
                    </button>

                    <button
                    onClick={() => setOpen(false)}
                    type="button"
                    className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium leading-6 text-gray-700 shadow-sm cursor-pointer hover:bg-gray-50"
                    >
                    Cancel
                    </button>
                </div>
            </div>
        </div>
    )
}

