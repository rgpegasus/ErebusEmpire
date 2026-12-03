import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@services/supabase/Client";

const BEAT_MS = 30_000;
const HIDDEN_KEY = "presenceHidden";
const PAGES = {
    catalog: "Parcourt le catalogue",
    downloads: "Gère ses téléchargements",
    social: "Est sur la page Social",
    settings: "Règle ses paramètres",
};

let state = {
    activity: null,
    page: null,
    pending: 0,
    hidden: localStorage.getItem(HIDDEN_KEY) === "true",
};
let beat = null;
let token = null;
const listeners = new Set();
const emit = (next, push = true) => {
    state = next;
    listeners.forEach((l) => l());
    push && beat?.();
};

export const setActivity = (activity) => {
    const same = (a, b) =>
        a?.type === b?.type &&
        a?.animeId === b?.animeId &&
        a?.episode === b?.episode;
    if (same(state.activity, activity)) return;
    emit({
        ...state,
        activity: activity && { ...activity, since: Date.now() },
    });
};
export const clearActivity = () => setActivity(null);
export const setPage = (pathname) => {
    const page = PAGES[pathname.split("/")[2]] ?? null;
    if (page !== (state.page?.text ?? null))
        emit({ ...state, page: page && { type: "browse", text: page } });
};
export const setPending = (pending) =>
    pending !== state.pending && emit({ ...state, pending }, false);
export const setHidden = (hidden) => {
    localStorage.setItem(HIDDEN_KEY, String(hidden));
    emit({ ...state, hidden });
};
export const usePresenceState = () =>
    useSyncExternalStore(
        (cb) => (listeners.add(cb), () => listeners.delete(cb)),
        () => state,
    );

// Départ : requête "keepalive" qui survit à la fermeture de la fenêtre (le token est gardé en mémoire)
const goOffline = () =>
    token &&
    fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/go_offline`, {
        method: "POST",
        keepalive: true,
        headers: {
            apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: "{}",
    }).catch(() => {});

export function usePresence(enabled) {
    useEffect(() => {
        if (!enabled) return;
        beat = async () => {
            const { error } = await supabase.rpc("set_presence", {
                p_activity: state.activity ?? state.page,
                p_hidden: state.hidden,
            });
            if (error) return console.warn("[presence]", error.message);
            const {
                data: { session },
            } = await supabase.auth.getSession();
            token = session?.access_token ?? null;
            const { count } = await supabase
                .from("friends")
                .select("id", { count: "exact", head: true })
                .eq("receiver_id", session?.user?.id)
                .eq("status", "pending");
            setPending(count ?? 0);
        };
        beat();
        const id = setInterval(beat, BEAT_MS);
        window.addEventListener("pagehide", goOffline);
        window.addEventListener("beforeunload", goOffline);
        return () => {
            clearInterval(id);
            window.removeEventListener("pagehide", goOffline);
            window.removeEventListener("beforeunload", goOffline);
            goOffline();
            beat = null;
        };
    }, [enabled]);
}
