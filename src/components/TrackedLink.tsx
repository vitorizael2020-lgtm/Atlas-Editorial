"use client";

import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { trackEvent, type AnalyticsParams } from "@/lib/analytics";

type TrackedEvent = {
  name: string;
  params?: AnalyticsParams;
};

type TrackedLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  events?: TrackedEvent[];
  eventName?: string;
  eventParams?: AnalyticsParams;
};

export function TrackedLink({
  events,
  eventName,
  eventParams,
  onClick,
  children,
  ...props
}: TrackedLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;

    const eventList = events?.length
      ? events
      : eventName
        ? [{ name: eventName, params: eventParams }]
        : [];

    for (const item of eventList) {
      trackEvent(item.name, item.params);
    }
  }

  return (
    <a {...props} onClick={handleClick}>
      {children}
    </a>
  );
}
