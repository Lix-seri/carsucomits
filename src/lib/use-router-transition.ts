"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

/**
 * router.refresh() and router.push() return at once, before the new page or data arrives.
 * Run inside a transition, `pending` stays true until it has, so a button can keep showing
 * "Saving…" until the screen actually reflects the change instead of going idle too early.
 */
export function useRouterTransition() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return {
    pending,
    refresh: () => startTransition(() => router.refresh()),
    push: (href: string) => startTransition(() => router.push(href)),
    replace: (href: string) => startTransition(() => router.replace(href)),
  };
}
