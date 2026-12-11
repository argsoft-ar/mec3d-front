import type { ReactNode } from "react";
import {
  AlertTriangle,
  CircleAlert,
  CircleCheck,
  Info,
  type LucideIcon,
} from "lucide-react";
import type { InlineAlertProps, InlineAlertVariant } from "./InlineAlert.types";
import "./InlineAlert.css";

const DEFAULT_ICONS: Record<InlineAlertVariant, LucideIcon> = {
  info: Info,
  success: CircleCheck,
  warning: AlertTriangle,
  danger: CircleAlert,
  neutral: Info,
};

function InlineAlert({
  children,
  title,
  variant = "info",
  icon,
  actions,
  actionsLayout = "inline",
  live,
  size = "medium",
  className = "",
}: Readonly<InlineAlertProps>) {
  const resolvedLive = live ?? (variant === "danger" ? "assertive" : "polite");
  const classes =
    `inline-alert inline-alert--${variant} inline-alert--${size} inline-alert--actions-${actionsLayout} ${className}`.trim();

  let iconNode: ReactNode = icon;
  if (icon === undefined) {
    const DefaultIcon = DEFAULT_ICONS[variant];
    iconNode = (
      <DefaultIcon size={size === "small" ? 16 : 18} strokeWidth={1.75} />
    );
  }

  const content = (
    <>
      {iconNode !== null && (
        <span className="inline-alert__icon" aria-hidden="true">
          {iconNode}
        </span>
      )}
      <div className="inline-alert__content">
        {title && <p className="inline-alert__title">{title}</p>}
        {children && <div className="inline-alert__message">{children}</div>}
      </div>
      {actions && <div className="inline-alert__actions">{actions}</div>}
    </>
  );

  if (resolvedLive === "assertive") {
    return (
      <div className={classes} role="alert">
        {content}
      </div>
    );
  }
  if (resolvedLive === "polite") {
    return <output className={classes}>{content}</output>;
  }
  return <div className={classes}>{content}</div>;
}

export default InlineAlert;
