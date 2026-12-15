import { UseFormRegister, UseFormWatch, FieldValues, Path } from 'react-hook-form';

interface SingleRangeSliderProps<T extends FieldValues> {
  reg: UseFormRegister<T>;
  watch: UseFormWatch<T>;
  name: Path<T>;
  min: number;
  max: number;
  label?: string;
  step?: any;
}

export const SingleRangeSlider = <T extends FieldValues>({
  reg,
  watch,
  name,
  min,
  max,
  label = 'Value',
  step
}: SingleRangeSliderProps<T>) => {
  // Watch value live, ensuring it stays clamped between min and max
  const rawValue = watch(name);
  const currentVal = Math.min(Math.max(Number(rawValue) || min, min), max);

  // Calculate percentage fill for the track gradient
  const fillPercent = ((currentVal - min) / (max - min)) * 100;

  return (
    <div className="w-full max-w-md p-2 space-y-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px]">
      {/* Live Label Readout */}
      <div className="flex justify-between items-center font-semibold text-slate-800">
        <span>{label}</span>
        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-md font-bold">
          {currentVal}
        </span>
      </div>

      {/* Range Input */}
      <input
        type="range"
        min={min}
        max={max}
        {...reg(name, {
          valueAsNumber: true,
          min: { value: min, message: `Cannot be less than ${min}` },
          max: { value: max, message: `Cannot exceed ${max}` },
        })}
        style={{
          background: `linear-gradient(to right, #2563eb ${fillPercent}%, #e2e8f0 ${fillPercent}%)`,
        }}
        className="w-full h-1 rounded-lg appearance-none cursor-pointer bg-[#4361ee] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      />

      {/* Scale Boundary Indicators */}
      <div className="flex justify-between font-medium text-slate-400">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};