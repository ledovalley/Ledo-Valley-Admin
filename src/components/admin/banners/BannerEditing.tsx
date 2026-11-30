"use client";

/*
 * Editing and ordering banners (used by Home banners and Shop banners).
 *   <BannerFooter>      under each banner card: position arrows, mobile-picture
 *                       status and Edit.
 *   <BannerEditDialog>  change the words, link, tea type and pictures without
 *                       deleting and re-uploading the banner.
 */
import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Pencil, Smartphone, X } from "lucide-react";
import axios from "@/lib/api";
import { getErrorMessage } from "@/lib/getErrorMessage";

export interface EditableBanner {
    _id: string;
    image: { url: string };
    mobileImage?: { url?: string } | null;
    title?: string;
    subtitle?: string;
    buttonText?: string;
    buttonLink?: string;
    teaType?: string | null;
    isActive: boolean;
}

/* Move a banner up or down and save the new order (the site shows them in this order). */
export async function moveBanner<T extends { _id: string }>(
    endpoint: string,
    list: T[],
    index: number,
    dir: -1 | 1
): Promise<T[]> {
    const to = index + dir;
    if (to < 0 || to >= list.length) return list;
    const next = [...list];
    [next[index], next[to]] = [next[to], next[index]];
    await axios.patch(`${endpoint}/reorder`, { ids: next.map((b) => b._id) });
    return next;
}

export function BannerFooter({
    index,
    count,
    banner,
    busy,
    onMove,
    onEdit,
}: {
    index: number;
    count: number;
    banner: EditableBanner;
    busy: boolean;
    onMove: (dir: -1 | 1) => void;
    onEdit: () => void;
}) {
    const hasMobile = !!banner.mobileImage?.url;
    return (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/5 px-4 py-3">
            <div className="flex items-center gap-1.5">
                <span className="mr-1 text-xs font-medium text-text-secondary">Position {index + 1}</span>
                <button
                    onClick={() => onMove(-1)}
                    disabled={busy || index === 0}
                    aria-label="Move up (show earlier)"
                    title="Show earlier"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-text-primary transition hover:bg-black/5 disabled:opacity-30"
                >
                    <ArrowUp className="h-4 w-4" />
                </button>
                <button
                    onClick={() => onMove(1)}
                    disabled={busy || index === count - 1}
                    aria-label="Move down (show later)"
                    title="Show later"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-text-primary transition hover:bg-black/5 disabled:opacity-30"
                >
                    <ArrowDown className="h-4 w-4" />
                </button>
            </div>
            <div className="flex items-center gap-2">
                <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        hasMobile ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"
                    }`}
                    title={hasMobile ? "Phones get the mobile picture" : "Phones download the large desktop picture: add a mobile one"}
                >
                    <Smartphone className="h-3 w-3" />
                    {hasMobile ? "Mobile picture" : "No mobile picture"}
                </span>
                <button
                    onClick={onEdit}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 px-3 py-1.5 text-xs font-medium text-text-primary transition hover:bg-black/5"
                >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                </button>
            </div>
        </div>
    );
}

export function BannerEditDialog({
    endpoint,
    banner,
    teaTypes,
    onClose,
    onSaved,
}: {
    endpoint: string; // e.g. "/admin/home-banner"
    banner: EditableBanner;
    teaTypes?: string[]; // shop banners only
    onClose: () => void;
    onSaved: () => void;
}) {
    const [title, setTitle] = useState(banner.title || "");
    const [subtitle, setSubtitle] = useState(banner.subtitle || "");
    const [buttonText, setButtonText] = useState(banner.buttonText || "");
    const [buttonLink, setButtonLink] = useState(banner.buttonLink || "");
    const [teaType, setTeaType] = useState(banner.teaType || "");
    const [image, setImage] = useState<File | null>(null);
    const [mobile, setMobile] = useState<File | null>(null);
    const [removeMobile, setRemoveMobile] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [mobilePreview, setMobilePreview] = useState<string | null>(null);
    useEffect(() => {
        if (!image) return setImagePreview(null);
        const url = URL.createObjectURL(image);
        setImagePreview(url);
        return () => URL.revokeObjectURL(url);
    }, [image]);
    useEffect(() => {
        if (!mobile) return setMobilePreview(null);
        const url = URL.createObjectURL(mobile);
        setMobilePreview(url);
        return () => URL.revokeObjectURL(url);
    }, [mobile]);

    const currentMobile = removeMobile ? null : mobilePreview || banner.mobileImage?.url || null;

    const save = async () => {
        const fd = new FormData();
        fd.append("title", title);
        fd.append("subtitle", subtitle);
        fd.append("buttonText", buttonText);
        fd.append("buttonLink", buttonLink);
        if (teaTypes) fd.append("teaType", teaType);
        if (image) fd.append("image", image);
        if (mobile) fd.append("mobileImage", mobile);
        else if (removeMobile) fd.append("removeMobileImage", "true");
        try {
            setSaving(true);
            setError("");
            await axios.put(`${endpoint}/${banner._id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
            onSaved();
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const input =
        "w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm text-text-primary outline-none transition focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10";

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm sm:p-4">
            <div role="dialog" aria-modal="true" aria-labelledby="banner-edit-title" className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
                <div className="flex items-start justify-between gap-3">
                    <h3 id="banner-edit-title" className="text-lg font-semibold text-text-primary">Edit banner</h3>
                    <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-text-secondary hover:bg-black/5">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                        <span className="mb-1.5 block text-sm font-medium text-text-primary">Desktop picture (wide)</span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imagePreview || banner.image.url} alt="" className="aspect-video w-full rounded-xl border border-black/10 object-cover" />
                        <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-brand-primary hover:underline">
                            Replace…
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => setImage(e.target.files?.[0] || null)} />
                        </label>
                    </div>
                    <div>
                        <span className="mb-1.5 block text-sm font-medium text-text-primary">
                            Mobile picture (tall) <span className="font-normal text-text-secondary">· about 828 px wide</span>
                        </span>
                        {currentMobile ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={currentMobile} alt="" className="aspect-video w-full rounded-xl border border-black/10 object-contain bg-bg-surface" />
                        ) : (
                            <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-black/15 bg-bg-surface px-4 text-center text-xs text-text-secondary">
                                None. Phones download the desktop picture (slower).
                            </div>
                        )}
                        <div className="mt-2 flex flex-wrap gap-3">
                            <label className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-brand-primary hover:underline">
                                {currentMobile ? "Replace…" : "Add…"}
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                        setMobile(e.target.files?.[0] || null);
                                        setRemoveMobile(false);
                                    }}
                                />
                            </label>
                            {currentMobile && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMobile(null);
                                        setRemoveMobile(true);
                                    }}
                                    className="text-sm font-medium text-red-600 hover:underline"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <label className="block text-sm sm:col-span-2">
                        <span className="mb-1 block font-medium text-text-primary">Title</span>
                        <input value={title} onChange={(e) => setTitle(e.target.value)} className={input} />
                    </label>
                    <label className="block text-sm sm:col-span-2">
                        <span className="mb-1 block font-medium text-text-primary">Subtitle</span>
                        <textarea value={subtitle} onChange={(e) => setSubtitle(e.target.value)} rows={2} className={`${input} resize-none`} />
                    </label>
                    <label className="block text-sm">
                        <span className="mb-1 block font-medium text-text-primary">Button text <span className="font-normal text-text-secondary">(optional)</span></span>
                        <input value={buttonText} onChange={(e) => setButtonText(e.target.value)} placeholder="Shop now" className={input} />
                    </label>
                    <label className="block text-sm">
                        <span className="mb-1 block font-medium text-text-primary">Button link <span className="font-normal text-text-secondary">(optional)</span></span>
                        <input value={buttonLink} onChange={(e) => setButtonLink(e.target.value)} placeholder="/shop" className={input} />
                    </label>
                    {teaTypes && (
                        <label className="block text-sm sm:col-span-2">
                            <span className="mb-1 block font-medium text-text-primary">Shown on</span>
                            <select value={teaType} onChange={(e) => setTeaType(e.target.value)} className={input}>
                                <option value="">The main Shop page</option>
                                {teaTypes.map((t) => (
                                    <option key={t} value={t}>{t} page</option>
                                ))}
                            </select>
                        </label>
                    )}
                </div>

                {error && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                <p className="mt-4 text-xs text-text-secondary">Changes show on the website within about 5 minutes.</p>

                <div className="mt-5 flex justify-end gap-3">
                    <button onClick={onClose} disabled={saving} className="rounded-xl px-4 py-2 text-sm font-medium text-text-secondary transition hover:bg-black/5 disabled:opacity-50">
                        Cancel
                    </button>
                    <button
                        onClick={save}
                        disabled={saving}
                        className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-primary/90 disabled:opacity-50"
                    >
                        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                        {saving ? "Saving…" : "Save"}
                    </button>
                </div>
            </div>
        </div>
    );
}
