import { formatPrice } from "../utils/format.ts";

// Draws every digit in a slot as wide as a "0", so numbers that change (totals, counts)
// never make the layout wiggle, whichever font is loaded.
export const Tabular = ({ text }: { text: string | number }) => {
    const value = String(text);
    return (
        <span className="whitespace-nowrap">
            <span className="sr-only">{value}</span>
            <span aria-hidden="true">
                {value.split('').map((char, index) =>
                    /\d/.test(char)
                        ? <span key={index} className="inline-block w-[1ch] text-center">{char}</span>
                        : <span key={index}>{char}</span>
                )}
            </span>
        </span>
    );
};

export const Price = ({ value }: { value: string | number | null | undefined }) => (
    <Tabular text={formatPrice(value)} />
);
