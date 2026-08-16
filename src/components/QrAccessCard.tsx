import { useEffect, useState } from "react";
import { Copy, Download, ExternalLink, Check } from "lucide-react";
import QRCode from "qrcode";

const QR_PATH = "/q/daily-prayers";

export function QrAccessCard({ active, slug = "daily-prayers" }: { active: boolean; slug?: string }) {
  const [origin, setOrigin] = useState("");
  const [svg, setSvg] = useState("");
  const [png, setPng] = useState("");
  const [copied, setCopied] = useState(false);

  const path = `/q/${slug}`;
  const url = origin ? `${origin}${path}` : path;

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    if (!origin) return;
    const opts = { margin: 1, width: 512, color: { dark: "#2A0E2E", light: "#FFFFFF" } } as const;
    void QRCode.toString(url, { ...opts, type: "svg" }).then(setSvg);
    void QRCode.toDataURL(url, opts).then(setPng);
  }, [origin, url]);

  const iconBtn =
    "inline-flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 text-primary transition hover:bg-primary/10";

  function download(href: string, filename: string) {
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    a.click();
  }

  return (
    <div className="rounded-2xl border border-accent/30 bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-foreground">QR access</h2>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-[0.15em] ${
            active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
          }`}
        >
          {active ? "Active" : "Inactive"}
        </span>
      </div>

      <p className="mt-2 break-all text-xs text-muted-foreground">{url}</p>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        {png ? (
          <img src={png} alt="QR code for the permanent Bu-ka daily link" className="h-32 w-32 rounded-xl border border-accent/30" />
        ) : (
          <div className="h-32 w-32 animate-pulse rounded-xl bg-muted" />
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={iconBtn}
            title="Copy link"
            aria-label="Copy the permanent QR link"
            onClick={() => {
              void navigator.clipboard.writeText(url).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              });
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
          <button
            type="button"
            className={iconBtn}
            title="Download PNG"
            aria-label="Download the QR code as a PNG"
            disabled={!png}
            onClick={() => download(png, `${slug}-qr.png`)}
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={iconBtn}
            title="Download SVG"
            aria-label="Download the QR code as an SVG"
            disabled={!svg}
            onClick={() =>
              download(`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`, `${slug}-qr.svg`)
            }
          >
            <span className="text-[10px] font-semibold">SVG</span>
          </button>
          <a
            className={iconBtn}
            href={path}
            target="_blank"
            rel="noreferrer"
            title="Test QR destination"
            aria-label="Open the QR destination in a new tab"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>

      <p className="mt-4 text-[11px] text-muted-foreground">
        This permanent link never encodes a date or phase — it always resolves to the correct daily
        or Ramadan experience.
      </p>
    </div>
  );
}
