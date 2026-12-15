import ToggleSwitch from "../../globalComponent/toggleSwitch";

export default function DeleteUser() {
  return (
    <div className="flex justify-between items-center">
      <p className="text-rose-500 font-medium">Delete this user</p>
      <ToggleSwitch/>
    </div>
  )
}

