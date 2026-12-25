import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { NewTab } from "@/components/NewTab";
import { cx } from "./cx";

type Common = {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  /** Adds an arrow that slides on hover. */
  arrow?: boolean;
  /** An icon before the label (any node, e.g. <Icon name="calendar" />). */
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};
type AsLink = Common & { href: string; external?: boolean } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children">;
type AsButton = Common & { href?: undefined; external?: never } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;
export type ButtonProps = AsLink | AsButton;

/**
 * The one button of the site. A link when it has `href` (internal pages use next/link; `external` opens a new tab
 * and tells screen readers so), otherwise a <button type="button">.
 */
export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", arrow = false, icon, className, children } = props;
  const cls = cx("ui-btn", `ui-btn--${variant}`, `ui-btn--${size}`, className);
  const inner = (
    <>
      {icon && <span className="ui-btn-icon" aria-hidden="true">{icon}</span>}
      <span>{children}</span>
      {arrow && <Icon name="arrow" className="ui-btn-arrow" />}
    </>
  );
  if (props.href !== undefined) {
    const { href, external, variant: _v, size: _s, arrow: _a, icon: _i, className: _c, children: _ch, ...rest } = props;
    if (external || /^(https?:|mailto:|tel:)/.test(href)) {
      const newTab = external ?? /^https?:/.test(href);
      return (
        <a href={href} className={cls} {...(newTab ? { target: "_blank", rel: "noopener" } : {})} {...rest}>
          {inner}{newTab && <NewTab />}
        </a>
      );
    }
    return <Link href={href} className={cls} {...rest}>{inner}</Link>;
  }
  const { variant: _v, size: _s, arrow: _a, icon: _i, className: _c, children: _ch, href: _h, external: _e, type = "button", ...rest } = props;
  return <button type={type} className={cls} {...rest}>{inner}</button>;
}
