import { Loader2 } from "lucide-react";

/*
 * Shown straight away when moving to another admin page (sidebar, links,
 * search results) while it loads, so a click never looks ignored.
 */
export default function AdminLoading() {
    return (
        <div className="flex min-h-[40vh] items-center justify-center" aria-busy="true">
            <div className="flex items-center gap-3 text-text-secondary">
                <Loader2 className="h-5 w-5 animate-spin text-brand-primary" />
                <span className="text-sm font-medium">Loading…</span>
            </div>
        </div>
    );
}
