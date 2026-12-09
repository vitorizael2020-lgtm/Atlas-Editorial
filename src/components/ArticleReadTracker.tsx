"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";

export function ArticleReadTracker({
  blog,
  articleSlug,
}: {
  blog: string;
  articleSlug: string;
}) {
  const fired = useRef(new Set<number>());

  useEffect(() => {
    const thresholds = [50, 75, 90];

    function checkDepth() {
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (documentHeight <= 0) return;

      const depth = Math.round((window.scrollY / documentHeight) * 100);
      for (const threshold of thresholds) {
        if (depth >= threshold && !fired.current.has(threshold)) {
          fired.current.add(threshold);
          trackEvent(`article_read_${threshold}`, {
            blog,
            article_slug: articleSlug,
            read_depth: threshold,
          });
        }
      }
    }

    checkDepth();
    window.addEventListener("scroll", checkDepth, { passive: true });
    window.addEventListener("resize", checkDepth);

    return () => {
      window.removeEventListener("scroll", checkDepth);
      window.removeEventListener("resize", checkDepth);
    };
  }, [articleSlug, blog]);

  return null;
}
