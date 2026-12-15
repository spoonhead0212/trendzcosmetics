import ToggleSwitch from "../../globalComponent/toggleSwitch";

export default function DeleteProduct() {
  return (
    <div className="flex justify-between items-center">
      <p className="text-rose-500 font-medium">Delete this product</p>
      <ToggleSwitch/>
    </div>
  )
}

