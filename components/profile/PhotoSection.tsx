"use client";
/* Photo: upload one (position and zoom it inside our hexagon, then save), bring back the sign-in photo, or remove it.
   Upload steps, all in the browser with the signed-in client: redraw on a 512x512 canvas (this also strips location
   data) as WebP, or JPG where WebP isn't supported, under 300 KB → upload to the "avatars" bucket at
   <user id>/<uuid>.webp → rpc use_uploaded_photo → delete the member's older files. If a step fails the old photo stays.
   In the preview nothing is sent anywhere: the redrawn photo is only shown on this page. */
import { useEffect, useRef, useState } from "react";
import { removePhoto, switchToLoginPhoto } from "@/app/dashboard/profile/actions";
import { friendlyError } from "@/lib/auth-errors";
import { createClient } from "@/lib/supabase/client";
import { initials, type Status } from "./parts";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IN = 20 * 1024 * 1024; // what we accept before shrinking
const MAX_OUT = 300 * 1024;
const OUT = 512;
const FRAME = 240; // editor frame, in CSS pixels
const PREVIEW_SAVED = "Saved (preview only)";
const KEPT = "Your photo wasn't changed, so your old one is still in place. Please try again in a moment.";

/** The sign-in service a photo address comes from, for the button label. */
export function loginService(url: string | null): string | null {
  if (!url) return null;
  let host = "";
  try { host = new URL(url).hostname; } catch { return null; }
  if (host.endsWith("githubusercontent.com")) return "GitHub";
  if (host.endsWith("googleusercontent.com")) return "Google";
  if (host.endsWith("licdn.com") || host.endsWith("linkedin.com")) return "LinkedIn";
  return null;
}

type Edit = { src: string; w: number; h: number; img: HTMLImageElement };

const toBlob = (c: HTMLCanvasElement, type: string, q: number) =>
  new Promise<Blob | null>((res) => c.toBlob(res, type, q));

/** Encodes as WebP (or JPG when the browser can't make WebP), stepping quality down until it fits under 300 KB. */
async function encode(c: HTMLCanvasElement): Promise<{ blob: Blob; ext: "webp" | "jpg" } | null> {
  for (const q of [0.9, 0.82, 0.74, 0.66, 0.58, 0.5, 0.42]) {
    let blob = await toBlob(c, "image/webp", q);
    let ext: "webp" | "jpg" = "webp";
    if (!blob || blob.type !== "image/webp") { blob = await toBlob(c, "image/jpeg", q); ext = "jpg"; }
    if (blob && blob.size <= MAX_OUT) return { blob, ext };
  }
  return null;
}

export function PhotoSection({ avatarUrl, name, loginPhoto, userId, preview = false, onChange }: {
  avatarUrl: string | null; name: string; loginPhoto: string | null; userId: string | null; preview?: boolean;
  onChange: (url: string | null) => void;
}) {
  const [edit, setEdit] = useState<Edit | null>(null);
  const [zoom, setZoom] = useState(1);
  const [off, setOff] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState<null | "upload" | "login" | "remove">(null);
  const [status, setStatus] = useState<Status>(null);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  useEffect(() => () => { if (edit) URL.revokeObjectURL(edit.src); }, [edit]);

  const service = loginService(loginPhoto);
  const showLogin = !!loginPhoto && loginPhoto !== avatarUrl;

  // Geometry: the image covers the frame at zoom 1; offsets are clamped so the frame is always filled.
  const base = edit ? FRAME / Math.min(edit.w, edit.h) : 1;
  const dw = edit ? edit.w * base * zoom : FRAME;
  const dh = edit ? edit.h * base * zoom : FRAME;
  const clamp = (x: number, y: number) => ({
    x: Math.max(-(dw - FRAME) / 2, Math.min((dw - FRAME) / 2, x)),
    y: Math.max(-(dh - FRAME) / 2, Math.min((dh - FRAME) / 2, y)),
  });
  const pos = clamp(off.x, off.y);
  const left = (FRAME - dw) / 2 + pos.x;
  const top = (FRAME - dh) / 2 + pos.y;

  function pick(file: File | undefined) {
    setStatus(null);
    if (!file) return;
    if (!TYPES.includes(file.type)) { setStatus({ kind: "error", text: "Please choose a JPG, PNG or WebP picture." }); return; }
    if (file.size > MAX_IN) { setStatus({ kind: "error", text: "That picture is very large. Please choose one under 20 MB." }); return; }
    const src = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { setEdit({ src, w: img.naturalWidth, h: img.naturalHeight, img }); setZoom(1); setOff({ x: 0, y: 0 }); };
    img.onerror = () => { URL.revokeObjectURL(src); setStatus({ kind: "error", text: "We couldn't open that picture. Please try another one." }); };
    img.src = src;
  }

  function cancel() { setEdit(null); if (input.current) input.current.value = ""; }

  function onKey(e: React.KeyboardEvent) {
    const step = e.shiftKey ? 24 : 8;
    const d = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key];
    if (d) { e.preventDefault(); setOff(clamp(pos.x + d[0], pos.y + d[1])); }
    if (e.key === "+" || e.key === "=") { e.preventDefault(); setZoom((z) => Math.min(3, +(z + 0.1).toFixed(2))); }
    if (e.key === "-") { e.preventDefault(); setZoom((z) => Math.max(1, +(z - 0.1).toFixed(2))); }
  }

  async function save() {
    if (!edit) return;
    setBusy("upload"); setStatus(null);
    try {
      const c = document.createElement("canvas");
      c.width = OUT; c.height = OUT;
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("canvas");
      const k = OUT / FRAME;
      ctx.fillStyle = "#ffffff"; // JPG has no transparency
      ctx.fillRect(0, 0, OUT, OUT);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(edit.img, left * k, top * k, dw * k, dh * k);
      const out = await encode(c);
      if (!out) { setStatus({ kind: "error", text: "We couldn't make that picture small enough. Please try another one." }); return; }

      if (preview) {
        onChange(c.toDataURL(out.blob.type));
        cancel(); setStatus({ kind: "ok", text: PREVIEW_SAVED });
        return;
      }
      if (!userId) { setStatus({ kind: "error", text: KEPT }); return; }
      const supabase = createClient();
      const path = `${userId}/${crypto.randomUUID()}.${out.ext}`;
      const up = await supabase.storage.from("avatars").upload(path, out.blob, { contentType: out.blob.type, upsert: false, cacheControl: "3600" });
      if (up.error) { setStatus({ kind: "error", text: KEPT }); return; }
      const { data, error } = await supabase.rpc("use_uploaded_photo", { p_file: path });
      if (error || typeof data !== "string") {
        await supabase.storage.from("avatars").remove([path]).catch(() => null);
        setStatus({ kind: "error", text: error ? `${friendlyError(error)} Your old photo is still in place.` : KEPT });
        return;
      }
      // Tidy away older uploads; a failure here doesn't affect the new photo.
      try {
        const { data: files } = await supabase.storage.from("avatars").list(userId, { limit: 100 });
        const old = (files ?? []).map((f) => `${userId}/${f.name}`).filter((p) => p !== path);
        if (old.length) await supabase.storage.from("avatars").remove(old);
      } catch { /* nothing more to do */ }
      onChange(data);
      cancel(); setStatus({ kind: "ok", text: "Your new photo is saved." });
    } catch {
      setStatus({ kind: "error", text: KEPT });
    } finally { setBusy(null); }
  }

  async function useLogin() {
    if (preview) { onChange(loginPhoto); setStatus({ kind: "ok", text: PREVIEW_SAVED }); return; }
    setBusy("login"); setStatus(null);
    try {
      const r = await switchToLoginPhoto();
      if (r.error) setStatus({ kind: "error", text: r.error });
      else { onChange(r.url ?? loginPhoto); setStatus({ kind: "ok", text: r.ok ?? "Saved." }); }
    } catch (e) { setStatus({ kind: "error", text: friendlyError(e) }); } finally { setBusy(null); }
  }

  async function remove() {
    if (preview) { onChange(null); setStatus({ kind: "ok", text: PREVIEW_SAVED }); return; }
    setBusy("remove"); setStatus(null);
    try {
      const r = await removePhoto({}, new FormData());
      if (r.error) setStatus({ kind: "error", text: r.error });
      else { onChange(null); setStatus({ kind: "ok", text: r.ok ?? "Your photo is removed." }); }
    } catch (e) { setStatus({ kind: "error", text: friendlyError(e) }); } finally { setBusy(null); }
  }

  return (
    <section id="pf-photo" className="pf-card" aria-labelledby="pf-photo-h">
      <h2 id="pf-photo-h" className="pf-h2" tabIndex={-1}>Photo</h2>
      <p className="pf-sub">Shown on your profile card. You can change or remove it at any time.</p>

      {!edit ? (
        <div className="pf-photo">
          <div className="pf-avatar pf-avatar-sm" aria-hidden="true">
            <div className="pf-avatar-in">
              {/* A plain img: photos come from different sign-in providers and storage, so their hosts vary. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {avatarUrl ? <img src={avatarUrl} alt="" width={88} height={100} referrerPolicy="no-referrer" /> : <span>{initials(name)}</span>}
            </div>
          </div>
          <div className="pf-photo-body">
            <p className="pf-text">{avatarUrl ? "This is your current photo." : "You have no photo yet, so your initials are shown."}</p>
            <label className={over ? "pf-drop pf-drop-over" : "pf-drop"}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files?.[0]); }}>
              <input ref={input} id="pf-upload" type="file" accept="image/jpeg,image/png,image/webp" className="pf-file"
                onChange={(e) => pick(e.target.files?.[0])} disabled={!!busy} aria-describedby="pf-upload-h" />
              <span className="pf-btn">Upload a photo</span>
              <span id="pf-upload-h" className="pf-hint">JPG, PNG or WebP. You can also drop one here.</span>
            </label>
            <div className="pf-auth-act">
              {showLogin && (
                <button type="button" className="pf-btn pf-btn-quiet" onClick={useLogin} disabled={!!busy}>
                  {busy === "login" ? "Saving…" : service ? `Use my ${service} photo` : "Use my sign-in photo"}
                </button>
              )}
              {avatarUrl && (
                <button type="button" className="pf-btn pf-btn-quiet" onClick={remove} disabled={!!busy}>
                  {busy === "remove" ? "Removing…" : "Remove photo"}
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="pf-editor">
          <div className="pf-frame" role="group" tabIndex={0} aria-label="Photo position. Drag, or use the arrow keys to move it, and plus or minus to zoom."
            aria-describedby="pf-frame-h" style={{ width: FRAME, height: FRAME }} onKeyDown={onKey}
            onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y }; }}
            onPointerMove={(e) => { const d = drag.current; if (d) setOff(clamp(d.ox + e.clientX - d.x, d.oy + e.clientY - d.y)); }}
            onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={edit.src} alt="" draggable={false} style={{ width: dw, height: dh, left, top }} />
            <svg className="pf-frame-mask" viewBox="0 0 240 240" aria-hidden="true">
              <path fillRule="evenodd" d="M0 0H240V240H0Z M120 8 L217 64 V176 L120 232 L23 176 V64 Z" />
              <polygon points="120,8 217,64 217,176 120,232 23,176 23,64" />
            </svg>
          </div>
          <div className="pf-editor-side">
            <p id="pf-frame-h" className="pf-hint">Drag the picture to place it inside the hexagon.</p>
            <div className="pf-field">
              <label htmlFor="pf-zoom">Zoom</label>
              <input id="pf-zoom" type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="pf-range" />
            </div>
            <div className="pf-preview-row">
              <div className="pf-avatar pf-avatar-sm" aria-hidden="true">
                <div className="pf-avatar-in pf-avatar-live">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={edit.src} alt="" style={{ width: `${(dw / FRAME) * 100}%`, height: `${(dh / FRAME) * 100}%`, left: `${(left / FRAME) * 100}%`, top: `${(top / FRAME) * 100}%` }} />
                </div>
              </div>
              <p className="pf-hint">How it will look</p>
            </div>
            <div className="pf-auth-act">
              <button type="button" className="pf-btn" onClick={save} disabled={!!busy}>{busy === "upload" ? "Saving…" : "Save photo"}</button>
              <button type="button" className="pf-btn pf-btn-quiet" onClick={cancel} disabled={!!busy}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <p className={status?.kind === "error" ? "pf-msg pf-msg-err" : "pf-msg pf-msg-ok"} role="status" aria-live="polite">{status?.text ?? ""}</p>
    </section>
  );
}
