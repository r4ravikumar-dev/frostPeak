"use client";

// Admin → Photos & videos (owner, 2026-12-30): staff choose a place on the website (the home page,
// a landing page or one of the six tour pages), upload a photo or a video, and it shows there.
// "Top photo or video" replaces the page's main photo (the newest one wins); a tour page's
// "Photo strip" adds photos and videos to the strip above "More tours", in the order set here.
// Pages refresh about once a minute, so a change shows on the site within a minute or two.
// The server checks the role (admin or operator), the file type and the size again.

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, ExternalLink, ImagePlus, Trash2 } from "lucide-react";
import { Dropdown } from "@/components/forms/Dropdown";
import { Chip, Empty, Loading, Panel, adminApi, errorOf, field, labelCls, primaryBtn, quietBtn, dangerBtn } from "@/components/admin/staff/shared";

interface Place {
  key: string;
  label: string;
  gallery: boolean;
}

interface Item {
  id: string;
  place: string;
  role: "COVER" | "GALLERY";
  kind: "IMAGE" | "VIDEO";
  src: string;
  alt: string;
  sortOrder: number;
  bytes: number;
  createdAt: string;
}

const MAX_MB = 100;
const pagePath = (key: string) => (key === "home" ? "/" : `/${key}`);
const size = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export function SiteMediaPanel({ notify }: { notify: (m: string) => void }) {
  const [places, setPlaces] = useState<Place[]>([]);
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");
  const [place, setPlace] = useState("home");
  const [role, setRole] = useState<"COVER" | "GALLERY">("COVER");
  const [alt, setAlt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const res = await adminApi<{ places: Place[]; items: Item[] }>("/site-media");
    if (!res.ok) return setError(errorOf(res.data, "Couldn't load photos and videos."));
    setError("");
    setPlaces(res.data.places ?? []);
    setItems(res.data.items ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const current = places.find((p) => p.key === place);
  useEffect(() => {
    if (current && !current.gallery && role === "GALLERY") setRole("COVER");
  }, [current, role]);

  const upload = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!file) return setFormError("Choose a photo or a video first.");
    if (!/^(image|video)\//.test(file.type)) return setFormError("That file isn't a photo or a video.");
    if (file.size > MAX_MB * 1024 * 1024) return setFormError(`The file is ${size(file.size)}. The limit is ${MAX_MB} MB: export a smaller copy.`);
    // XHR, not fetch, so the upload can show its progress (videos take a while on a phone).
    const q = new URLSearchParams({ place, role, alt, fileName: file.name });
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/admin/site-media/upload?${q}`);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (ev) => ev.lengthComputable && setProgress(Math.round((ev.loaded / ev.total) * 100));
    xhr.onload = () => {
      setProgress(null);
      let data: { error?: string } = {};
      try {
        data = JSON.parse(xhr.responseText || "{}");
      } catch {
        // Not JSON: a proxy refused it (e.g. too large); use the status below.
      }
      if (xhr.status === 201) {
        setFile(null);
        setAlt("");
        if (fileRef.current) fileRef.current.value = "";
        notify(`Added to ${current?.label ?? place}. It shows on the website within a minute or two.`);
        void load();
      } else if (xhr.status === 413) {
        setFormError("The file is too large for the server. Export a smaller or shorter copy and try again.");
      } else {
        setFormError(errorOf(data, `Upload failed (${xhr.status || "no connection"}). Try again.`));
      }
    };
    xhr.onerror = () => {
      setProgress(null);
      setFormError("The upload stopped (connection lost). Try again.");
    };
    setProgress(0);
    xhr.send(file);
  };

  const patch = async (item: Item, body: Partial<Pick<Item, "alt" | "sortOrder">>) => {
    setBusyId(item.id);
    const res = await adminApi(`/site-media/${item.id}`, "PATCH", body);
    setBusyId(null);
    if (!res.ok) return notify(errorOf(res.data, "Couldn't save that change."));
    void load();
  };

  const remove = async (item: Item) => {
    setBusyId(item.id);
    const res = await adminApi(`/site-media/${item.id}`, "DELETE");
    setBusyId(null);
    setConfirmId(null);
    if (!res.ok) return notify(errorOf(res.data, "Couldn't remove it."));
    notify("Removed. The page shows its own photo again where nothing else is set.");
    void load();
  };

  // Swap two neighbours, then number the whole strip 0, 1, 2… so the order is always clear.
  const move = async (list: Item[], i: number, dir: -1 | 1) => {
    if (!list[i] || !list[i + dir]) return;
    const next = [...list];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setBusyId(list[i].id);
    for (let n = 0; n < next.length; n++) if (next[n].sortOrder !== n) await adminApi(`/site-media/${next[n].id}`, "PATCH", { sortOrder: n });
    setBusyId(null);
    void load();
  };

  const grouped = useMemo(() => {
    const out = new Map<string, { covers: Item[]; gallery: Item[] }>();
    for (const p of places) out.set(p.key, { covers: [], gallery: [] });
    for (const it of items ?? []) {
      const g = out.get(it.place) ?? { covers: [], gallery: [] };
      (it.role === "COVER" ? g.covers : g.gallery).push(it);
      out.set(it.place, g);
    }
    out.forEach((g) => {
      g.covers.sort((x, y) => y.createdAt.localeCompare(x.createdAt));
      g.gallery.sort((x, y) => x.sortOrder - y.sortOrder || x.createdAt.localeCompare(y.createdAt));
    });
    return out;
  }, [items, places]);

  const Thumb = ({ it }: { it: Item }) => (
    <div className="relative h-24 w-36 shrink-0 overflow-hidden bg-obsidian-900">
      {it.kind === "VIDEO" ? (
        <video src={it.src} muted playsInline preload="metadata" className="h-full w-full object-cover" aria-label={it.alt || "Video"} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={it.src} alt={it.alt} className="h-full w-full object-cover" loading="lazy" />
      )}
      {it.kind === "VIDEO" && <span className="absolute bottom-1 left-1 bg-black/70 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-white">Video</span>}
    </div>
  );

  const Row = ({ it, note, list, i }: { it: Item; note?: string; list?: Item[]; i?: number }) => (
    <li className="flex flex-wrap items-start gap-4 px-6 py-4">
      <Thumb it={it} />
      <div className="min-w-[14rem] flex-1">
        <label className={labelCls} htmlFor={`alt-${it.id}`}>
          Description (for Google and screen readers)
        </label>
        <input
          id={`alt-${it.id}`}
          defaultValue={it.alt}
          maxLength={300}
          placeholder="e.g. Moraine Lake at sunrise"
          className={`${field} !py-2 !text-sm`}
          onBlur={(e) => e.target.value !== it.alt && patch(it, { alt: e.target.value })}
        />
        <p className="mt-1.5 text-xs text-slate-500">
          {note ? `${note} · ` : ""}
          {size(it.bytes)} · added {new Date(it.createdAt).toLocaleDateString("en-CA", { day: "numeric", month: "short", year: "numeric" })}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {list && i !== undefined && (
          <>
            <button type="button" className={quietBtn} disabled={busyId === it.id || i === 0} onClick={() => move(list, i, -1)} aria-label="Move earlier in the strip">
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" className={quietBtn} disabled={busyId === it.id || i === list.length - 1} onClick={() => move(list, i, 1)} aria-label="Move later in the strip">
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
        {confirmId === it.id ? (
          <>
            <button type="button" className={dangerBtn} disabled={busyId === it.id} onClick={() => remove(it)}>
              Yes, remove
            </button>
            <button type="button" className={quietBtn} onClick={() => setConfirmId(null)}>
              Keep
            </button>
          </>
        ) : (
          <button type="button" className={dangerBtn} onClick={() => setConfirmId(it.id)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Remove
          </button>
        )}
      </div>
    </li>
  );

  return (
    <div className="space-y-6">
      <Panel id="media-add" title="Add a photo or video" description="Pick where it goes on the website, then upload. Photos are made web-ready for you; videos play silently on a loop (MP4, MOV or WebM, up to 100 MB).">
        <form onSubmit={upload} className="grid gap-5 px-6 py-6 lg:grid-cols-2">
          <Dropdown
            label="Where on the website"
            labelClassName={labelCls}
            value={place}
            onChange={setPlace}
            options={places.map((p) => ({ value: p.key, label: p.label }))}
          />
          <fieldset>
            <legend className={labelCls}>Use it as</legend>
            <div className="flex flex-wrap gap-2">
              <label className={`${quietBtn} cursor-pointer ${role === "COVER" ? "!border-obsidian-900" : ""}`}>
                <input type="radio" name="role" value="COVER" checked={role === "COVER"} onChange={() => setRole("COVER")} className="accent-obsidian-900" />
                Top photo or video
              </label>
              <label className={`${quietBtn} ${current?.gallery ? "cursor-pointer" : "cursor-not-allowed opacity-50"} ${role === "GALLERY" ? "!border-obsidian-900" : ""}`}>
                <input type="radio" name="role" value="GALLERY" disabled={!current?.gallery} checked={role === "GALLERY"} onChange={() => setRole("GALLERY")} className="accent-obsidian-900" />
                Photo strip (tour pages)
              </label>
            </div>
          </fieldset>
          <div>
            <label className={labelCls} htmlFor="media-file">
              Photo or video
            </label>
            <input
              ref={fileRef}
              id="media-file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif,video/mp4,video/quicktime,video/webm"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm file:mr-4 file:h-11 file:cursor-pointer file:rounded-full file:border-0 file:bg-obsidian-900 file:px-5 file:text-sm file:text-white"
            />
            {file && <p className="mt-1.5 text-xs text-slate-500">{file.name} · {size(file.size)}</p>}
          </div>
          <div>
            <label className={labelCls} htmlFor="media-alt">
              Description (for Google and screen readers)
            </label>
            <input id="media-alt" value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={300} placeholder="e.g. Emerald Lake from the bridge" className={field} />
          </div>
          <div className="flex flex-wrap items-center gap-4 lg:col-span-2">
            <button type="submit" className={primaryBtn} disabled={progress !== null}>
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              {progress !== null ? `Uploading… ${progress}%` : "Upload"}
            </button>
            {progress !== null && (
              <div className="h-1.5 w-48 overflow-hidden bg-obsidian-900/10" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
                <div className="h-full bg-obsidian-900 transition-[width]" style={{ width: `${progress}%` }} />
              </div>
            )}
            {formError && (
              <p role="alert" className="text-sm text-red-700">
                {formError}
              </p>
            )}
          </div>
        </form>
      </Panel>

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-800 ring-1 ring-red-200">
          {error}
        </p>
      )}

      {items === null && !error && <Loading />}

      {items !== null &&
        places.map((p) => {
          const g = grouped.get(p.key) ?? { covers: [], gallery: [] };
          return (
            <Panel
              key={p.key}
              id={`media-${p.key.replace(/\W+/g, "-")}`}
              title={p.label}
              actions={
                <a href={pagePath(p.key)} target="_blank" rel="noreferrer" className={quietBtn}>
                  View page
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              }
            >
              {g.covers.length === 0 && g.gallery.length === 0 ? (
                <Empty>Nothing added yet: the page shows its own photos.</Empty>
              ) : (
                <ul className="divide-y divide-obsidian-900/[0.06]">
                  {g.covers.map((it, i) => (
                    <Row key={it.id} it={it} note={i === 0 ? "Top photo · showing on the site" : "Top photo · not shown (a newer one is)"} />
                  ))}
                  {g.gallery.map((it, i) => (
                    <Row key={it.id} it={it} note={`Photo strip · ${i + 1} of ${g.gallery.length}`} list={g.gallery} i={i} />
                  ))}
                </ul>
              )}
              {g.covers.length > 0 && (
                <p className="border-t border-obsidian-900/[0.06] px-6 py-3 text-xs text-slate-500">
                  <Chip className="mr-2 bg-obsidian-50 !px-2 !py-0.5 text-xs">Tip</Chip>
                  Remove the top photo to bring back the page&apos;s own one.
                </p>
              )}
            </Panel>
          );
        })}
    </div>
  );
}
