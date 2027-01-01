import NextLink from "next/link";
import type { ComponentProps } from "react";

type LinkProps = Omit<ComponentProps<typeof NextLink>, "href"> & { href: string };

/** Every link in the site goes through here. */
export default function Link({ href, ...resto }: LinkProps) {
  return <NextLink href={href} {...resto} />;
}
