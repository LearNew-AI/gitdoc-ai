import { InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, icon, className, id, ...props }, ref) => {
        return (
            <div className="flex flex-col gap-1.5">
                {label && (
                    <label htmlFor={id} className="text-sm font-medium text-gray-300">
                        {label}
                    </label>
                )}
                <div className="relative">
                    {icon && (
                        <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">
                            {icon}
                        </span>
                    )}
                    <input
                        ref={ref}
                        id={id}
                        className={cn(
                            'input-field',
                            icon && 'pl-10',
                            error && 'border-red-500/60 focus:ring-red-500',
                            className
                        )}
                        {...props}
                    />
                </div>
                {error && <p className="text-xs text-red-400">{error}</p>}
            </div>
        );
    }
);
Input.displayName = 'Input';
