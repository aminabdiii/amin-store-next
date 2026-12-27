import type { ComponentProps } from "react";
import { HiCheck } from "react-icons/hi2";

export default function Toggle(props: Omit<ComponentProps<"input">, "type">) {
  return (
    <span className="toggle">
      <input {...props} type="checkbox" />
      <span aria-hidden>
        <HiCheck />
      </span>
    </span>
  );
}
