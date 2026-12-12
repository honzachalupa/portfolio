"use client";

import { Button, type ButtonProps } from "@heroui/button";
import Link from "next/link";

export function LinkButton({
  children,
  ...props
}: Omit<ButtonProps, "as"> & { href: string }): React.ReactNode {
  return (
    <Button {...props} as={Link}>
      {children}
    </Button>
  );
}
