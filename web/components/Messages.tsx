"use client";
import { createContext, useContext } from "react";

export type FormMessages = { saved: string; errors: Record<string, string>; fields: Record<string, string> };

const Context = createContext<FormMessages>({ saved: "", errors: {}, fields: {} });
export const useFormMessages = () => useContext(Context);

/** Hands the few texts that forms need to the browser, in the chosen language. */
export function Messages({ value, children }: { value: FormMessages; children: React.ReactNode }) {
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
