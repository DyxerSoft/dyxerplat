"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { usePathname } from "next/navigation";

export function ThemeProvider({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname=usePathname();
  const publicPage=pathname === "/" || pathname.startsWith("/products") || pathname.startsWith("/blog");
  return (
    <NextThemesProvider attribute="class" defaultTheme={publicPage ? "light" : "dark"} enableSystem={false}>
      {children}
    </NextThemesProvider>
  );
}
