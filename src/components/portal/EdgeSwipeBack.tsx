"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Left-edge swipe-to-go-back gesture for touch devices (incl. standalone PWA,
 * where the browser's native edge-back gesture is unavailable). A swipe that
 * starts within ~28px of the left edge and travels right past the threshold
 * triggers router.back(). Starting from the very edge avoids hijacking
 * horizontal scrolling inside tables/carousels.
 */
export function EdgeSwipeBack() {
  const router = useRouter();

  useEffect(() => {
    const EDGE = 28; // px from the left edge to arm the gesture
    const THRESHOLD = 70; // px of rightward travel to trigger
    const MAX_OFF_AXIS = 50; // px of vertical drift allowed
    const MAX_TIME = 700; // ms — must be a deliberate swipe, not a slow drag

    let startX = 0;
    let startY = 0;
    let startT = 0;
    let tracking = false;

    const onStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t && t.clientX <= EDGE) {
        tracking = true;
        startX = t.clientX;
        startY = t.clientY;
        startT = Date.now();
      } else {
        tracking = false;
      }
    };

    const onEnd = (e: TouchEvent) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - startX;
      const dy = Math.abs(t.clientY - startY);
      if (dx > THRESHOLD && dy < MAX_OFF_AXIS && Date.now() - startT < MAX_TIME) {
        router.back();
      }
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [router]);

  return null;
}
