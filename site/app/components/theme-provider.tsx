"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

// The theme script has already run from the server HTML; rendered again on the client React 19
// reports it as a script it will not execute, so the client copy is marked as plain data.
const CLIENT_SCRIPT_PROPS =
  typeof window === "undefined" ? undefined : ({ type: "application/json" } as const);

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider scriptProps={CLIENT_SCRIPT_PROPS} {...props}>
      {children}
    </NextThemesProvider>
  );
}
