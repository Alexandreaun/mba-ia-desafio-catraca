"use client";

import { usePathname } from "next/navigation";
import Link from "./Link";

type LinkNavegacaoProps = { href: string; children: string };

/** Top-bar item; underlined when it is the current page. */
export default function LinkNavegacao({ href, children }: LinkNavegacaoProps) {
  const atual = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={atual ? "page" : undefined}
      className="flex min-h-12 items-center font-semibold text-inherit no-underline aria-[current=page]:shadow-[inset_0_-3px_0_var(--color-tomate)]"
    >
      {children}
    </Link>
  );
}
