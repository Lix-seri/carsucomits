"use client";
import { useRef, useState } from "react";
import { useRouterTransition } from "@/lib/use-router-transition";
import { Camera, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";

export function AvatarUploader({
  fullName, initialUrl,
}: { fullName: string; initialUrl: string | null }) {
  const { pending, refresh } = useRouterTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState<string | null>(initialUrl);
  const [sending, setBusy] = useState(false);
  // Busy until the refreshed page is on screen, not just until the request returns.
  const busy = sending || pending;
  const [error, setError] = useState<string | null>(null);

  async function onChoose(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/profile/avatar", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Upload failed."); return; }
      setUrl(data.url);
      refresh();
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function onRemove() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/profile/avatar", { method: "DELETE" });
      if (res.ok) { setUrl(null); refresh(); }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="relative">
        <Avatar name={fullName} src={url} size="xl" ringed />
        <button
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="absolute bottom-0 right-0 grid h-9 w-9 place-items-center rounded-full border-2 border-surface bg-brand-500 text-white shadow transition hover:bg-brand-600 disabled:opacity-50"
          aria-label="Upload profile picture"
          type="button"
        >
          <Camera className="h-4 w-4" />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={onChoose}
          className="hidden"
        />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          aria-busy={busy}
          className="text-xs font-semibold text-brand-600 hover:underline disabled:opacity-50"
        >
          {busy ? "Uploading…" : url ? "Change photo" : "Add a photo"}
        </button>
        {url && !busy && (
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-1 text-xs font-semibold text-danger-600 hover:underline"
          >
            <Trash2 className="h-3 w-3" /> Remove
          </button>
        )}
      </div>
      {error && <p className="text-xs text-danger-600">{error}</p>}
    </div>
  );
}
