import { create } from "zustand";
import { persist } from "zustand/middleware";

type UIStore = {
  editUserModal: boolean;

  setEditUserModal: (isOpen: boolean) => void;
};

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      // State
      editUserModal: false,

      // Actions
      setEditUserModal: (isOpen) => {
        set({ editUserModal: isOpen });
      },

    }),

    {
      name: "ui-storage",
    }
  )
);