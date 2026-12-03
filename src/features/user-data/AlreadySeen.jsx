import { AnimeLibrary } from "./components/AnimeLibrary";

export const AlreadySeen = () => (
    <AnimeLibrary
        storageKey="animeAlreadySeen"
        title="Animés & Scans déjà vus :"
        customType="Terminé"
    />
);
