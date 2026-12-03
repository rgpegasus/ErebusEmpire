import { AnimeLibrary } from "./components/AnimeLibrary";

export const Watchlist = () => (
    <AnimeLibrary
        storageKey="animeWatchlist"
        title="Animés & Scans à Regarder :"
        customType="~à Regarder"
    />
);
