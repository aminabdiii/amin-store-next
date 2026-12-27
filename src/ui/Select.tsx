import type { ComponentProps } from "react";
import { HiChevronDown } from "react-icons/hi2";

export default function Select({ className = "", ...props }: ComponentProps<"select">) {
  return (
    <span className={`field-select block ${className}`}>
      <select {...props} />
      <HiChevronDown aria-hidden />
    </span>
  );
}
