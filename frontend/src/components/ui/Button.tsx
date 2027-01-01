import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/utils";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" };

export function Button({ className, variant = "secondary", ...props }: Props) {
  return <button className={cx("button", `button-${variant}`, className)} {...props} />;
}
