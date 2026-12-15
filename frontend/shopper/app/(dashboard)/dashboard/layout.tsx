import { OpenDeleteProvider } from "@/Hook/deleteUserModal"

export default function DashboardLayout({
  productModal,
  newProductModal,
  userModal,
  editUserModal,
  editProductModal,
  searchItemModal,
  searchUserModal,
  order,
  status,
  children
}: {
    productModal: React.ReactNode
    newProductModal: React.ReactNode
    userModal: React.ReactNode
    editUserModal: React.ReactNode
    editProductModal: React.ReactNode
    searchItemModal: React.ReactNode
    searchUserModal: React.ReactNode
    order: React.ReactNode,
    status: React.ReactNode,
    children: React.ReactNode
}) {
  return (
    <section>
      <OpenDeleteProvider>
        {productModal}
        {newProductModal}
        {userModal}
        {editUserModal}
        {editProductModal}
        {searchItemModal}
        {searchUserModal}
        {order}
        {status}
        {children}
      </OpenDeleteProvider>
        
    </section>
  )
}
