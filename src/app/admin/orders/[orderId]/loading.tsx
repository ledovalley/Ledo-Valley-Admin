import { Loader2 } from "lucide-react";

/*
 * Shown the moment an order is clicked (from the orders list, the dashboard,
 * search or a customer), while the order page loads, so it's clear the
 * click worked.
 */
export default function OrderLoading() {
    return (
        <div className="space-y-6" aria-busy="true">
            <section className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-3 text-text-secondary">
                    <Loader2 className="h-5 w-5 animate-spin text-brand-primary" />
                    <span className="text-sm font-medium">Opening order…</span>
                </div>
                <div className="mt-4 h-8 w-48 animate-pulse rounded-lg bg-black/5" />
                <div className="mt-3 h-4 w-72 max-w-full animate-pulse rounded bg-black/5" />
            </section>
            <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="h-72 animate-pulse rounded-2xl border border-black/10 bg-white" />
                <div className="h-72 animate-pulse rounded-2xl border border-black/10 bg-white" />
            </div>
        </div>
    );
}
