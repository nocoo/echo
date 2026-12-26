import { LinkProvider, ThemeProvider, Toaster, TooltipProvider } from "@nocoo/basalt";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";
import { Link } from "react-router";

const EXTERNAL_HREF = /^(?:https?:|mailto:|tel:)/i;

const AppRouterLink = forwardRef<
  HTMLAnchorElement,
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string }
>(function AppRouterLink({ href, ...props }, ref) {
  if (EXTERNAL_HREF.test(href)) {
    return <a ref={ref} href={href} {...props} />;
  }
  return <Link ref={ref} to={href} {...props} />;
});

export function BasaltProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="theme">
      <LinkProvider render={AppRouterLink}>
        <TooltipProvider>
          {children}
          <Toaster />
        </TooltipProvider>
      </LinkProvider>
    </ThemeProvider>
  );
}
