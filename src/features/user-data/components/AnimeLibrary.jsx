import { animeData } from "@services/data/animeRepository";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./AnimeLibrary.module.css";
import { LoginPageBackground } from "@utils/dispatchers/Pictures";
import BackgroundCover from "@components/background-cover/BackgroundCover";
import ContentsCarousel from "@components/contents-carousel/ContentsCarousel";
import { useLoader } from "@context/loader-context/LoaderContext";
import { Loader } from "@features/loader/Loader";
export const AnimeLibrary = ({
    storageKey,
    title,
    customType,
    sort = false,
}) => {
    const [animeList, setAnimeList] = useState([]);
    const navigate = useNavigate();
    const [searchValue, setSearchValue] = useState("");
    const { loading, withLoading } = useLoader();
    const loadAnimeList = async () => {
        try {
            await withLoading(async () => {
                const all = (await animeData.loadAll(storageKey)) ?? {};
                let animes = Object.entries(all).map(([key, data]) => ({
                    key,
                    ...data,
                }));
                animes.sort((a, b) =>
                    (a.animeTitle ?? "").localeCompare(b.animeTitle ?? ""),
                );
                if (sort)
                    animes = animes.filter(
                        (an, i, arr) =>
                            i === 0 || an.animeTitle !== arr[i - 1].animeTitle,
                    );
                setAnimeList(animes);
            });
        } catch (e) {
            console.error("[library]", e);
        }
    };
    useEffect(() => {
        loadAnimeList();
    }, []);

    if (loading) {
        return <Loader />;
    }
    const deleteAnime = async (anime) => {
        const all = await animeData.loadAll(storageKey);
        if (!all) return;

        if (sort) {
            const keysToDelete = Object.entries(all)
                .filter(([key, data]) => data.animeTitle === anime.animeTitle)
                .map(([key]) => key);
            for (const key of keysToDelete) {
                await animeData.delete(storageKey, key);
            }
            setAnimeList((prev) =>
                prev.filter((an) => an.animeTitle !== anime.animeTitle),
            );
        } else {
            await animeData.delete(storageKey, anime.key);
            setAnimeList((prev) => prev.filter((an) => an.key !== anime.key));
        }
    };

    return (
        <div className="MainPage">
            <BackgroundCover
                coverInfo={LoginPageBackground}
                whileWatching={false}
                isAnime={false}
            />
            <div className={styles.Container}>
                <ContentsCarousel
                    data={animeList}
                    title={title}
                    onClickEpisode={(anime) =>
                        navigate(`/erebus-empire/${anime.animeId}`)
                    }
                    getEpisodeCover={(anime) => anime.animeCover}
                    getEpisodeTitle={(anime) => anime.animeTitle}
                    enableShiftDelete={true}
                    isSeason={true}
                    searchBy={"library"}
                    onDeleteEpisode={(anime) => deleteAnime(anime)}
                    customType={customType}
                    searchValue={searchValue}
                    setSearchValue={setSearchValue}
                />
            </div>
        </div>
    );
};
