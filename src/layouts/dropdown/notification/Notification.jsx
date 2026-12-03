import { animeData } from "@services/data/animeRepository";
import React, { useEffect, useState, useRef, useContext } from "react";
import { getRealEpisodeName } from "@utils/functions/getRealEpisodeName";
import { useLoader } from "@context/loader-context/LoaderContext";
import { useNavigate } from "react-router-dom";
import ImgLoader from "@components/img-loader/ImgLoader";
import styles from "./Notification.module.css";
import { UserContext } from "@context/user-context/UserContext";
const NotificationDropdown = ({ icon }) => {
    const [notif, setNotif] = useState(localStorage.getItem("notif") || "on");

    useEffect(() => {
        const updateNotifState = () => {
            const notifState = localStorage.getItem("notif") || "on";
            setNotif(notifState);
        };

        window.addEventListener("notifChanged", updateNotifState);
        return () =>
            window.removeEventListener("notifChanged", updateNotifState);
    }, []);

    const [notifVisible, setNotifVisible] = useState(false);
    const [notifiedEpisodes, setNotifiedEpisodes] = useState([]);
    const notifVisibleRef = useRef(notifVisible);
    const notifiedEpisodesRef = useRef(null);
    const { withLoading } = useLoader();
    const iconRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        notifVisibleRef.current = notifVisible;
    }, [notifVisible]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            setTimeout(() => {
                if (
                    notifVisibleRef.current &&
                    notifiedEpisodesRef.current &&
                    !notifiedEpisodesRef.current.contains(event.target) &&
                    !iconRef.current?.contains(event.target)
                ) {
                    setNotifVisible(false);
                }
            }, 0);
        };

        document.addEventListener("click", handleClickOutside);
        return () => document.removeEventListener("click", handleClickOutside);
    }, []);

    const loadNotifiedEpisodes = async () => {
        const all = await animeData.loadAll("notifiedEpisodes");
        if (!all) return;
        const episodes = Array.isArray(all) ? all : Object.values(all);
        episodes.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
        setNotifiedEpisodes(episodes);
    };

    const toggleNotifiedEpisodes = () => {
        if (!notifVisible) {
            loadNotifiedEpisodes();
        }
        setNotifVisible((prev) => !prev);
    };

    const handleEpisodeClick = async (episode) => {
        try {
            await withLoading(async () => {
                const found = await getRealEpisodeName(episode);
                if (!found) return;
                setNotifVisible(false);
                navigate(found.path, {
                    state: {
                        episodeTitle: found.matchedEmbed.title,
                        episodes: { [episode.language]: found.embedData },
                        animeId: found.animeId,
                        seasonId: found.seasonId,
                        animeTitle: episode.title,
                        seasonTitle: found.seasonTitle,
                        animeCover: episode.cover,
                        seasonUrl: episode.url,
                        availableLanguages: [episode.language],
                        selectedLanguage: episode.language,
                    },
                });
            });
        } catch (err) {
            console.error("Erreur lors de la navigation :", err);
        }
    };

    return (
        <>
            <div
                ref={iconRef}
                onClick={toggleNotifiedEpisodes}
                className={styles.ContainerButton}
            >
                {icon}
            </div>

            {notifVisible && notif === "on" ? (
                <div
                    className={styles.ResultContainer}
                    ref={notifiedEpisodesRef}
                >
                    {notifiedEpisodes?.length > 0 ? (
                        <div>
                            {notifiedEpisodes.map((episode) => (
                                <div
                                    key={
                                        episode.title +
                                        episode.episode +
                                        episode.language
                                    }
                                    className={styles.Item}
                                    onClick={() => handleEpisodeClick(episode)}
                                >
                                    <div className={styles.Cover}>
                                        <ImgLoader
                                            key={
                                                episode.title +
                                                episode.episode +
                                                episode.language
                                            }
                                            anime={episode}
                                        />
                                    </div>
                                    <div>
                                        <h3 className={styles.AnimeTitle}>
                                            {episode?.title}
                                        </h3>
                                        <h4 className={styles.EpisodeTitle}>
                                            {`${episode.language?.toUpperCase()} - ${episode?.episode}`}
                                        </h4>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="AFK">Aucun épisode sorti</div>
                    )}
                </div>
            ) : (
                notifVisible && (
                    <div className={styles.List} ref={notifiedEpisodesRef}>
                        <div
                            className="AFK"
                            onClick={() => {
                                navigate("/erebus-empire/settings");
                                setNotifVisible(false);
                            }}
                        >
                            Activer les notifications
                        </div>
                    </div>
                )
            )}
        </>
    );
};

export default NotificationDropdown;
