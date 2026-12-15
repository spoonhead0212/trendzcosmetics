import { UseFormRegister, UseFormWatch } from "react-hook-form";


interface FormValues {
    price: number;
    [key: string]: any;
}

interface CustomInputProps {
    reg: UseFormRegister<FormValues>;
    watch: UseFormWatch<FormValues>;
    min: number;
    max: number;
}

export default function PriceRangeSlider({ min, max, reg, watch }: CustomInputProps) {
    const watchPrice = watch('price');

    return (
        <div>
            <p>Price Range</p>
            <div>
                <output>{min}</output>
                <output>{watchPrice}</output>
            </div>

            <input id="price" type="range" min={min} max={max} step={100} {...reg('price')} />
        </div>
    );
}