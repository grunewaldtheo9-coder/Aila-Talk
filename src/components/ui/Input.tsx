"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import clsx from "clsx";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, id, ...props }, ref) => {
    const inputId = id ?? props.name;
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-bold uppercase tracking-wide text-aila-muted"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-aila-muted">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={clsx(
              "w-full rounded-md border border-aila-border bg-aila-surface2 py-2.5 pr-3",
              icon ? "pl-9" : "pl-3",
              "text-sm text-aila-text placeholder:text-aila-muted/60",
              "focus:outline-none focus:ring-2 focus:ring-aila-primary/60 focus:border-aila-primary",
              "transition-colors",
              error && "border-aila-danger focus:ring-aila-danger/50",
              className
            )}
            {...props}
          />
        </div>
        {error && <span className="text-xs text-aila-danger">{error}</span>}
      </div>
    );
  }
);
Input.displayName = "Input";
