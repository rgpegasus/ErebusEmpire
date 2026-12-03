import { handle, memo, asArray, MIN, LANGS, HOSTS } from "./utils";

export function registerSeasonHandlers(scraper) {
    handle(
        "get-seasons",
        (animeUrl, langs = []) =>
            memo(`seasons:${animeUrl}:${langs}`, 10 * MIN, () =>
                scraper.getSeasons(animeUrl, langs, ["Anime", "Scans"]),
            ).then(asArray),
        [],
    );

    handle(
        "get-available-languages",
        (seasonUrl) =>
            memo(`langs:${seasonUrl}`, 10 * MIN, () =>
                scraper.getAvailableLanguages(seasonUrl, LANGS, false),
            ).then(asArray),
        [],
    );

    handle(
        "get-episodes",
        (seasonUrl, allHost = false, includeInfo = false) =>
            memo(`eps:${seasonUrl}:${allHost}:${includeInfo}`, 2 * MIN, () =>
                scraper.getEmbed(seasonUrl, HOSTS, allHost, includeInfo, true),
            ),
        (_u, _a, includeInfo) => (includeInfo ? {} : []),
    );
    handle(
        "get-episodes-before",
        (animeUrl, seasonId) =>
            memo(
                `episodes-before:${animeUrl}:${seasonId}`,
                10 * MIN,
                async () => {
                    const seasons = await scraper.getSeasons(animeUrl, LANGS, [
                        "Anime",
                    ]);

                    const index = seasons.findIndex(
                        (s) => s.url.split("/")[5] === seasonId,
                    );

                    if (index === -1) {
                        throw new Error("Saison introuvable");
                    }

                    let total = 0;

                    for (const season of seasons.slice(0, index)) {
                        const languages = await scraper.getAvailableLanguages(
                            season.url,
                            LANGS,
                            true,
                        );

                        const info = languages[0];

                        if (!info || !Number.isFinite(info.episodeCount)) {
                            throw new Error(
                                `Impossible de compter les épisodes : ${season.title}`,
                            );
                        }

                        total += info.episodeCount;
                    }

                    return total;
                },
            ),
        0,
    );
}
