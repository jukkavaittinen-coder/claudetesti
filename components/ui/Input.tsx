import { clsx } from "clsx";
import { InputHTMLAttributes, forwardRef, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, ...props }, ref) => (
    <div className="space-y-1">
      {label && <label className="block text-sm font-medium text-stone-700">{label}</label>}
      <input
        ref={ref}
        className={clsx(
          "w-full px-3 py-2 border rounded-lg text-sm bg-white text-stone-900 placeholder-stone-400",
          "focus:outline-none focus:ring-2 focus:ring-stone-500 focus:border-transparent",
          error ? "border-red-400" : "border-stone-300",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
);
Input.displayName = "Input";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className, children, ...props }, ref) => (
    <div className="space-y-1">
      {label && <label className="block text-sm font-medium text-stone-700">{label}</label>}
      <select
        ref={ref}
        className={clsx(
          "w-full px-3 py-2 border rounded-lg text-sm bg-white text-stone-900",
          "focus:outline-none focus:ring-2 focus:ring-stone-500 focus:border-transparent",
          error ? "border-red-400" : "border-stone-300",
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
);
Select.displayName = "Select";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, className, ...props }, ref) => (
    <div className="space-y-1">
      {label && <label className="block text-sm font-medium text-stone-700">{label}</label>}
      <textarea
        ref={ref}
        className={clsx(
          "w-full px-3 py-2 border border-stone-300 rounded-lg text-sm bg-white text-stone-900 placeholder-stone-400",
          "focus:outline-none focus:ring-2 focus:ring-stone-500 focus:border-transparent",
          className
        )}
        {...props}
      />
    </div>
  )
);
Textarea.displayName = "Textarea";
