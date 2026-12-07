"use client";

import { useEffect } from "react";

/** sessionStorage key for the half-filled registration form. */
export const DRAFT_KEY = "gaicc-registration-draft";

/** Forgets the saved form once a registration has gone through. */
export function ClearDraft() {
  useEffect(() => {
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* Storage blocked: nothing was saved. */
    }
  }, []);
  return null;
}
