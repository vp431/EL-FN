import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface PriceCellProps {
    price: number;
    className?: string;
}

export const PriceCell = ({ price, className }: PriceCellProps) => {
    const lastValue = useRef(price);
    const [highlightColor, setHighlightColor] = useState<'green' | 'red' | null>(null);

    useEffect(() => {
        if (price > lastValue.current) {
            setHighlightColor('green');
        } else if (price < lastValue.current) {
            setHighlightColor('red');
        }
        lastValue.current = price;

        const timeoutId = setTimeout(() => setHighlightColor(null), 1000);
        return () => clearTimeout(timeoutId);
    }, [price]);

    return (
        <div
            className={cn(
                "transition-colors duration-300 font-mono",
                highlightColor === 'green' && "text-green-500",
                highlightColor === 'red' && "text-red-500",
                !highlightColor && "text-foreground",
                className
            )}
        >
            ${price.toFixed(4)}
        </div>
    );
};
