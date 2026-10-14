
import type { ChangeEvent } from "react";

interface NexoriaInputProps {
  label: string;
  type?: "text" | "email" | "password";
  placeholder?: string;
  name?: string;
  value?: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
}

export default function NexoriaInput({
  label,
  type = "text",
  placeholder,
  name,
  value,
  onChange,
  required,
}: NexoriaInputProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <label
        htmlFor={name}
        className="text-sm font-medium text-slate-700"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className="
          h-12
          w-full
          rounded-xl
          border
          border-slate-300
          bg-white
          px-4
          text-slate-900
          outline-none
          transition
          placeholder:text-slate-400
          focus:border-blue-500
          focus:ring-4
          focus:ring-blue-100
        "
      />
    </div>
  );
}
