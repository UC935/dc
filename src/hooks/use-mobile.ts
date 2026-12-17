"use client";

import { useMediaQuery } from "@/hooks/use-media-query";

/** Returns true for viewports narrower than the desktop navigation breakpoint. */
export function useIsMobile() {
  return useMediaQuery("(max-width: 767px)");
}
