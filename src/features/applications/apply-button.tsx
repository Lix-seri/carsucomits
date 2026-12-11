"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { startNavigationProgress } from "@/components/layout/navigation-progress";
import { Dialog } from "@/components/ui/dialog";
import { Field, FormError } from "@/components/ui/form";

export function ApplyButton({ commissionId, disabled, label = "Apply now" }: { commissionId: string; disabled?: boolean; label?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await api(`/api/commissions/${commissionId}/apply`, { json: { coverLetter } });
    if (!res.ok) {
      setBusy(false);
      return setError(res.error);
    }
    // The dialog stays open on "Submitting…" until the hub replaces this page.
    startNavigationProgress();
    router.push("/hub");
    router.refresh();
  }

  if (disabled) {
    return (
      <button disabled className="btn-secondary w-full">
        {label}
      </button>
    );
  }

  return (
    <>
      <button onClick={() => { setError(null); setOpen(true); }} className="btn-primary w-full">
        {label} <ArrowRight aria-hidden className="h-4 w-4" />
      </button>
      <Dialog open={open} onClose={() => !busy && setOpen(false)} title="Apply to this commission" description="The commissioner sees your profile, ratings and this note.">
        <form noValidate onSubmit={submit} className="space-y-4">
          <Field label={<>Cover letter <span className="font-normal text-muted">(optional)</span></>} hint={`${coverLetter.length} / 500`}>
            <textarea
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Briefly tell the commissioner why you're a good fit."
              maxLength={500}
              className="input min-h-28"
            />
          </Field>
          <FormError message={error} />
          <div className="flex gap-3">
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
            <button type="submit" disabled={busy} aria-busy={busy} className="btn-primary flex-1">{busy ? "Submitting…" : "Send application"}</button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
