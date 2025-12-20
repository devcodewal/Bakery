import React, { useRef, useEffect } from 'react';

export default function OtpInput({ length = 6, value, onChange }) {
    const inputs = useRef([]);

    // Ensure inputs ref array is correct length
    useEffect(() => {
        inputs.current = inputs.current.slice(0, length);
    }, [length]);

    const processChange = (e, idx) => {
        const val = e.target.value;
        if (/[^0-9]/.test(val)) return; // Only allow numbers

        const newValue = value.split('');
        newValue[idx] = val.substring(val.length - 1);
        const finalValue = newValue.join('');

        onChange(finalValue);

        // Move to next input if value is entered
        if (val && idx < length - 1) {
            inputs.current[idx + 1].focus();
        }
    };

    const onKeyUp = (e, idx) => {
        if (e.key === 'Backspace' && !value[idx] && idx > 0) {
            inputs.current[idx - 1].focus();
        }
    };

    const onPaste = (e) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData('text').slice(0, length);
        if (/^[0-9]+$/.test(pasted)) {
            onChange(pasted);
            // Focus on the last filled input or the first empty one
            const targetIdx = Math.min(pasted.length, length - 1);
            inputs.current[targetIdx].focus();
        }
    };

    return (
        <div className="flex gap-2 justify-between">
            {[...Array(length)].map((_, idx) => (
                <input
                    key={idx}
                    ref={(el) => inputs.current[idx] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength="1"
                    value={value[idx] || ''}
                    onChange={(e) => processChange(e, idx)}
                    onKeyUp={(e) => onKeyUp(e, idx)}
                    onPaste={onPaste}
                    className="w-12 h-14 text-center text-xl font-bold border border-gray-300 rounded-xl focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all bg-white"
                />
            ))}
        </div>
    );
}
