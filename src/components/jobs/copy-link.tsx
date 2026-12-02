"use client";

import { Copy } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { buttonClass } from "@/components/ui/button";

export function CopyLink({ url }: { url: string }) {
  const { show } = useToast();
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <code className="block-box min-w-0 flex-1 truncate px-3 py-2.5 font-mono text-sm shadow-none">{url}</code>
      <button
        type="button"
        className={buttonClass("secondary")}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            show("Link disalin");
          } catch {
            show("Gagal menyalin. Salin manual dari kotak di sebelah.", "error");
          }
        }}
      >
        <Copy className="size-4" aria-hidden="true" />
        Salin link
      </button>
    </div>
  );
}
