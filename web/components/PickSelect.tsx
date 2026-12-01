"use client";
import { useRef } from "react";

/**
 * A list that acts as soon as a choice is made with a pointer. Arrow keys change a closed list in
 * some browsers, so keyboard users confirm with Enter.
 */
export function PickSelect({ onPick, children, ...props }: Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> & { onPick: (select: HTMLSelectElement) => void }) {
  const keyboard = useRef(false);
  return (
    <select
      {...props}
      className="input"
      onPointerDown={() => (keyboard.current = false)}
      onKeyDown={(e) => {
        keyboard.current = e.key !== "Enter";
        if (e.key === "Enter") onPick(e.currentTarget);
      }}
      onChange={(e) => { if (!keyboard.current) onPick(e.currentTarget); }}
    >
      {children}
    </select>
  );
}
