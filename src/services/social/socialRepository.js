import { supabase } from "@services/supabase/Client";

const unwrap = ({ data, error }) => {
    if (error) throw new Error(error.message);
    return data;
};

export const social = {
    list: () => supabase.rpc("get_social").then(unwrap),
    search: (q) => supabase.rpc("search_profiles", { p_query: q }).then(unwrap),
    request: (id) =>
        supabase.rpc("send_friend_request", { p_receiver: id }).then(unwrap),
    accept: (friendshipId) =>
        supabase
            .from("friends")
            .update({
                status: "accepted",
                updated_at: new Date().toISOString(),
            })
            .eq("id", friendshipId)
            .then(unwrap),
    remove: (friendshipId) =>
        supabase.from("friends").delete().eq("id", friendshipId).then(unwrap),
    stats: (userId) =>
        supabase.rpc("friend_stats", { p_friend: userId }).then(unwrap),
    // Bannière : même bucket que l'avatar. dataUrl = null → retour à la bannière par défaut
    setBanner: async (userId, dataUrl) => {
        const store = supabase.storage.from("avatars"),
            path = `${userId}/banner.jpg`;
        let url = null;
        if (dataUrl) {
            const bytes = Uint8Array.from(atob(dataUrl.split(",")[1]), (c) =>
                c.charCodeAt(0),
            );
            unwrap(
                await store.upload(
                    path,
                    new Blob([bytes], { type: "image/jpeg" }),
                    {
                        contentType: "image/jpeg",
                        upsert: true,
                        cacheControl: "3600",
                    },
                ),
            );
            url = `${store.getPublicUrl(path).data.publicUrl}?t=${Date.now()}`;
        } else await store.remove([path]);
        unwrap(
            await supabase
                .from("profiles")
                .update({ banner_url: url })
                .eq("id", userId),
        );
        return url;
    },
};
