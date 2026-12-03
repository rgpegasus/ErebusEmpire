import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import {
    FaPlay,
    FaPause,
    FaVolumeUp,
    FaVolumeDown,
    FaVolumeOff,
    FaVolumeMute,
    FaUndoAlt,
    FaRedoAlt,
    FaExpand,
    FaCompress,
    FaStepForward,
    FaClone,
    FaDownload,
    FaArrowLeft,
} from "react-icons/fa";
import { MdPictureInPictureAlt } from "react-icons/md";
import { LuSlidersHorizontal } from "react-icons/lu";
import { FiX } from "react-icons/fi";
import "./VideoPlayer.css";
import { FlagDispatcher } from "@utils/dispatchers/Flags";

export const ErebusPlayer = ({
    src,
    title = false,
    subTitle = false,
    titleMedia = false,
    cover = false,
    extraInfoMedia = false,
    fullPlayer = true,
    backButton = undefined,
    episodeSources = undefined,
    autoPlay = false,
    onEnded = undefined,
    onErrorVideo = undefined,
    onNextClick = undefined,
    onClickItemListReproduction = undefined,
    onDownloadClick = undefined,
    onCrossClick = undefined,
    startPosition = 0,
    openingTime = [0, 0],
    dataNext = {},
    reprodutionList = [],
    onTimeUpdate = undefined,
    overlayEnabled = true,
    primaryColor = "var(--color-logo)",
    secundaryColor = "var(--color-text-primary)",
    fontFamily = "var(--font-family-main)",
    availableLanguages = undefined,
    currentLanguage = undefined,
    onChangeLanguage = undefined,
    settingsEnabled = true,
}) => {
    const videoRef = useRef(null);
    const timerRef = useRef(null);
    const timerBuffer = useRef(null);
    const playerElement = useRef(null);
    const listReproduction = useRef(null);
    const volumeTimeoutRef = useRef(null);
    const [videoReady, setVideoReady] = useState(false);
    const [playing, setPlaying] = useState(autoPlay);
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [end, setEnd] = useState(false);
    const [controlBackEnd, setControlBackEnd] = useState(false);
    const [fullScreen, setFullScreen] = useState(false);
    const [volume, setVolume] = useState(100);
    const [muted, setMuted] = useState(false);
    const [error, setError] = useState(false);
    const [waitingBuffer, setWaitingBuffer] = useState(false);
    const [showControls, setShowControls] = useState(false);
    const [showInfo, setShowInfo] = useState(false);
    const [started, setStarted] = useState(false);
    const [showControlVolume, setShowControlVolume] = useState(false);
    const [showDataNext, setShowDataNext] = useState(false);
    const [showReproductionList, setShowReproductionList] = useState(false);
    const [showSettingsMenu, setShowSettingsMenu] = useState(false);
    const [currentSource, setCurrentSource] = useState(src);
    const sources = episodeSources?.host?.map((host, i) => ({
        host,
        url: episodeSources.url[i],
    }));

    const handleVolumeChange = (direction) => {
        if (!videoRef.current) return;

        setShowControlVolume(true);
        if (volumeTimeoutRef.current) {
            clearTimeout(volumeTimeoutRef.current);
        }
        volumeTimeoutRef.current = setTimeout(() => {
            setShowControlVolume(false);
            setShowControls(false);
        }, 1500);

        const currentVol = videoRef.current.volume * 100;
        const newVol =
            direction === "up"
                ? Math.min(100, currentVol + 10)
                : Math.max(0, currentVol - 10);

        setMuted(false);
        videoRef.current.muted = false;
        setVolumeAction(newVol);
        hoverScreen();
    };
    const secondsToHms = (d) => {
        d = Number(d);
        const h = Math.floor(d / 3600);
        const m = Math.floor((d % 3600) / 60);
        let s = Math.floor((d % 3600) % 60);
        let seconds = s.toString();

        if (s < 10) {
            seconds = `0${s}`;
        }

        if (h) {
            return `${h}:${m}:${seconds}`;
        }

        return `${m}:${seconds}`;
    };

    const timeUpdate = (e) => {
        setShowInfo(false);
        setEnd(false);
        if (playing) setPlaying(true);
        if (waitingBuffer) setWaitingBuffer(false);

        if (timerBuffer.current) clearTimeout(timerBuffer.current);
        timerBuffer.current = setTimeout(() => setWaitingBuffer(true), 5000);

        const target = e.target;
        setProgress(target.currentTime);

        if (typeof onTimeUpdate === "function" && videoRef.current) {
            onTimeUpdate({
                currentTime: videoRef.current.currentTime,
                duration: videoRef.current.duration,
            });
        }
    };

    const goToPosition = (position) => {
        if (videoRef.current) {
            videoRef.current.currentTime = position;
            setProgress(position);
        }
    };
    const handleSelectSource = (source) => {
        if (currentSource !== source.url) {
            setCurrentSource(source.url);
            setShowSettingsMenu(false);
        }
    };
    const play = () => {
        if (videoRef.current) {
            setPlaying(!playing);
            if (videoRef.current.paused) {
                videoRef.current.play()?.catch(() => {});
            } else {
                videoRef.current.pause();
            }
        }
    };

    const onEndedFunction = () => {
        if (videoRef.current) {
            if (
                +startPosition === +videoRef.current.duration &&
                !controlBackEnd
            ) {
                setControlBackEnd(true);
                videoRef.current.currentTime = videoRef.current.duration - 30;
                if (autoPlay) {
                    setPlaying(true);
                    videoRef.current.play()?.catch(() => {});
                } else {
                    setPlaying(false);
                }
            } else {
                setEnd(true);
                setPlaying(false);
                if (onEnded) onEnded();
            }
        }
    };

    const nextSeconds = (seconds) => {
        if (videoRef.current) {
            const current = videoRef.current.currentTime;
            const total = videoRef.current.duration;

            if (current + seconds >= total - 2) {
                videoRef.current.currentTime = total - 1;
                setProgress(videoRef.current.currentTime);
                return;
            }

            videoRef.current.currentTime += seconds;
            setProgress(videoRef.current.currentTime);
        }
    };

    const previousSeconds = (seconds) => {
        if (videoRef.current) {
            const current = videoRef.current.currentTime;

            if (current - seconds <= 0) {
                videoRef.current.currentTime = 0;
                setProgress(videoRef.current.currentTime);
                return;
            }

            videoRef.current.currentTime -= seconds;
            setProgress(videoRef.current.currentTime);
        }
    };

    const startVideo = () => {
        if (videoRef.current) {
            try {
                setDuration(videoRef.current.duration);
                setVideoReady(true);

                if (!started) {
                    setStarted(true);
                    setPlaying(false);
                    if (autoPlay) {
                        videoRef.current.play()?.catch(() => {});
                        setPlaying(!videoRef.current.paused);
                    }
                }
            } catch (err) {
                setPlaying(false);
            }
        }
    };
    const errorVideo = () => {
        const urls = sources?.map((s) => s.url) ?? [];
        const next = urls[urls.indexOf(currentSource) + 1];
        if (next) {
            setCurrentSource(next);
            return;
        }
        if (onErrorVideo) onErrorVideo();
        setError("Erreur de lecture");
    };

    const setMuttedAction = (value) => {
        if (videoRef.current) {
            setMuted(value);
            setShowControlVolume(false);
            videoRef.current.muted = value;
        }
    };

    const setVolumeAction = (value) => {
        if (videoRef.current) {
            setVolume(value);
            videoRef.current.volume = value / 100;
        }
    };

    const enterFullScreen = () => {
        if (window.api?.setFullscreen) {
            window.api.setFullscreen(true);
            setFullScreen(true);
            return;
        }
        playerElement.current?.requestFullscreen?.().catch(() => {});
        setFullScreen(true);
    };

    const exitFullScreen = () => {
        if (window.api?.setFullscreen) {
            window.api.setFullscreen(false);
            setFullScreen(false);
            return;
        }
        if (document.fullscreenElement) document.exitFullscreen?.();
        setFullScreen(false);
    };

    const chooseFullScreen = () => {
        if (fullScreen) {
            exitFullScreen();
        } else {
            enterFullScreen();
        }
    };

    const setStateFullScreen = () =>
        setFullScreen(Boolean(document.fullscreenElement));

    const controllScreenTimeOut = () => {
        if (showReproductionList) {
            return;
        }
        setShowControls(false);
        if (videoRef.current.paused) setShowInfo(true);
    };

    const hoverScreen = () => {
        setShowControls(true);
        setShowInfo(false);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(controllScreenTimeOut, 2500);
    };

    const handleControlClick = (e) => {
        e?.stopPropagation();
        setShowControls(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(controllScreenTimeOut, 2500);
    };
    const getKeyBoardInteration = (e) => {
        if (
            /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName) ||
            e.target?.isContentEditable
        )
            return;
        if (e.key === " " && videoRef.current) {
            if (videoRef.current.paused) {
                videoRef.current.play()?.catch(() => {});
                setPlaying(true);
                hoverScreen();
            } else {
                videoRef.current.pause();
                setPlaying(false);
                hoverScreen();
            }
        }
        if (e.key === "ArrowLeft") {
            previousSeconds(5);
            hoverScreen();
        }
        if (e.key === "ArrowRight") {
            nextSeconds(10);
            hoverScreen();
        }
        if (e.key === "ArrowUp") {
            e.preventDefault();
            handleVolumeChange("up");
        }
        if (e.key === "ArrowDown") {
            e.preventDefault();
            handleVolumeChange("down");
        }
    };
    const ChangeLanguage = (lang) => {
        const selectedLanguage = lang.toLowerCase();
        if (selectedLanguage !== currentLanguage) {
            onChangeLanguage(selectedLanguage);
        }
    };
    const scrollToSelected = () => {
        const element = listReproduction.current;
        if (element) {
            const selected = element.getElementsByClassName("selected")[0];
            const position = selected?.offsetTop;
            const height = selected?.offsetHeight;
            if (position && height) element.scrollTop = position - height * 2;
        }
    };

    const togglePiP = async () => {
        if (!videoRef.current) return;
        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture();
            } else {
                await videoRef.current.requestPictureInPicture();
            }
        } catch (err) {
            console.error("PiP error:", err);
        }
    };
    useEffect(() => {
        if (!fullPlayer) return;

        window.api?.setFullscreen?.(true);
        setFullScreen(true);

        return () => {
            window.api?.setFullscreen?.(false);
        };
    }, [fullPlayer]);
    useEffect(() => {
        if (showReproductionList) scrollToSelected();
    }, [showReproductionList]);

    useEffect(() => {
        if (currentSource && videoRef.current) {
            setProgress(0);
            setDuration(0);
            setVideoReady(false);
            setError(false);
            setShowReproductionList(false);
            setShowDataNext(false);
            setPlaying(autoPlay);
        }
    }, [currentSource]);
    useEffect(() => {
        const video = videoRef.current;
        const sync = () => setPlaying(!video.paused);
        video?.addEventListener("pause", sync);
        video?.addEventListener("play", sync);
        return () => {
            video?.removeEventListener("pause", sync);
            video?.removeEventListener("play", sync);
        };
    }, []);

    useEffect(() => {
        document.addEventListener("keydown", getKeyBoardInteration);
        document.addEventListener("fullscreenchange", setStateFullScreen);

        return () => {
            document.removeEventListener("keydown", getKeyBoardInteration);
            document.removeEventListener(
                "fullscreenchange",
                setStateFullScreen,
            );
            if (timerRef.current) clearTimeout(timerRef.current);
            if (timerBuffer.current) clearTimeout(timerBuffer.current);
        };
    }, []);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !currentSource) return;

        const tryPlay = () => {
            if (!autoPlay) return;
            video.play().catch((e) => {
                if (e.name !== "AbortError") console.warn("play():", e.message);
            });
        };
        const resume = () => {
            if (startPosition > 0 && video.currentTime < 1)
                video.currentTime = startPosition;
        };
        video.addEventListener("loadedmetadata", resume, { once: true });

        const isHLS = /\.m3u8(\?|$)/i.test(currentSource);
        let hls = null;

        if (isHLS && Hls.isSupported()) {
            hls = new Hls({
                startPosition: startPosition > 0 ? startPosition : -1,
                enableWorker: true,
            });
            hls.on(Hls.Events.MANIFEST_PARSED, tryPlay);
            hls.on(Hls.Events.ERROR, (_e, data) => {
                if (!data.fatal) return;
                if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
                else if (data.type === Hls.ErrorTypes.MEDIA_ERROR)
                    hls.recoverMediaError();
                else errorVideo();
            });
            hls.loadSource(currentSource);
            hls.attachMedia(video);
        } else if (
            isHLS &&
            video.canPlayType("application/vnd.apple.mpegurl")
        ) {
            video.src = currentSource;
            tryPlay();
        } else if (isHLS) {
            setError("Format HLS non supporté.");
        } else {
            video.src = currentSource;
            tryPlay();
        }

        return () => {
            video.removeEventListener("loadedmetadata", resume);
            if (hls) hls.destroy();
            else {
                video.removeAttribute("src");
                video.load();
            }
        };
    }, [currentSource]);

    const renderLoading = () => (
        <div className="loading" style={{ "--primaryColor": primaryColor }}>
            <div>
                <div />
                <div />
                <div />
            </div>
        </div>
    );

    const renderInfoVideo = () => {
        return (
            <div
                className={`standby-info ${showInfo && !showSettingsMenu && !playing ? "show" : ""}`}
                style={{
                    "--primaryColor": primaryColor,
                    "--secundaryColor": secundaryColor,
                }}
            >
                {(title || subTitle) && (
                    <section className="center">
                        <h3 className="text">Vous regardez</h3>
                        <h1 className="title">{title}</h1>
                        <h2 className="sub-title">{subTitle}</h2>
                    </section>
                )}
                <footer>En pause</footer>
            </div>
        );
    };

    const renderCloseVideo = () => (
        <div
            className={`video-pre-loading ${!videoReady || error ? "show" : ""} ${error ? "error" : ""}`}
        >
            {(title || subTitle) && (
                <header>
                    <div>
                        <h1>{title}</h1>
                        <h2>{subTitle}</h2>
                    </div>
                    <FiX onClick={onCrossClick} />
                </header>
            )}
        </div>
    );

    const getVolumeIcon = () => {
        if (muted) return <FaVolumeMute />;
        if (volume >= 60) return <FaVolumeUp />;
        if (volume >= 10) return <FaVolumeDown />;
        if (volume > 0) return <FaVolumeOff />;
        return <FaVolumeMute />;
    };
    const clickTimeout = useRef(null);
    const handleClick = () => {
        if (clickTimeout.current === null) {
            clickTimeout.current = setTimeout(() => {
                play();
                hoverScreen();
                clickTimeout.current = null;
            }, 250);
        }
    };
    const handleDoubleClick = () => {
        if (clickTimeout.current !== null) {
            clearTimeout(clickTimeout.current);
            clickTimeout.current = null;
        }
        chooseFullScreen();
    };

    return (
        <div
            className={`container ${error ? "hide-video" : ""} ${fullScreen ? "pseudo-fullscreen" : ""}`}
            onMouseMove={hoverScreen}
            ref={playerElement}
            onClick={handleClick}
            onDoubleClick={handleDoubleClick}
            style={{ fontFamily }}
        >
            {(videoReady === false ||
                (waitingBuffer === true && playing === true)) &&
                !error &&
                !end &&
                renderLoading()}

            {overlayEnabled && renderInfoVideo()}

            {renderCloseVideo()}

            <video
                ref={videoRef}
                src={currentSource}
                controls={false}
                onCanPlay={startVideo}
                onTimeUpdate={timeUpdate}
                onError={errorVideo}
                onEnded={onEndedFunction}
                referrerPolicy="no-referrer"
            />
            {showSettingsMenu && (
                <>
                    <div
                        className="settings-overlay"
                        onClick={() => setShowSettingsMenu(false)}
                    />
                    <div
                        className="settings-menu-slide"
                        onClick={(e) => e.stopPropagation()}
                        onDoubleClick={(e) => e.stopPropagation()}
                    >
                        <div className="settings-menu-header">
                            <span>Paramètres</span>
                            <button
                                className="close-button"
                                onClick={() => {
                                    setShowSettingsMenu(false);
                                    videoRef.current.play()?.catch(() => {});
                                }}
                            >
                                <FiX />
                            </button>
                        </div>
                        <div className="settings-menu-content">
                            <div className="SettingsMenuTop">
                                <div className="SettingsMenuTop-cover">
                                    <img
                                        src={cover}
                                        alt="Cover"
                                        draggable="false"
                                        className="SettingsMenuTop-image"
                                    />
                                </div>
                                <div className="SettingsMenuTop-title">
                                    <div className="SettingsMenuTop-animeTitle">
                                        {title}
                                    </div>
                                    <h1 className="SettingsMenuTop-subTitle">
                                        {subTitle}
                                    </h1>
                                </div>
                            </div>
                            <div className="TopBar-profile-separation"></div>
                            <div className="SettingsMenuSources-list">
                                {sources?.map((source, index) => (
                                    <button
                                        key={index}
                                        onClick={() =>
                                            handleSelectSource(source)
                                        }
                                        className={`SettingsMenuSources-item ${
                                            currentSource === source.url
                                                ? "selected"
                                                : ""
                                        }`}
                                    >
                                        Lecteur {index + 1}
                                    </button>
                                ))}
                            </div>
                            <div className="TopBar-profile-separation"></div>
                            <div className="SettingsMenuAvailableLanguages">
                                {availableLanguages.map((lang, index) => {
                                    const flag = FlagDispatcher(
                                        lang.toLowerCase(),
                                    );
                                    return (
                                        <span
                                            onClick={() => ChangeLanguage(lang)}
                                            key={index}
                                            className={`SettingsMenuLanguageItem${currentLanguage === lang.toLowerCase() ? " selected" : ""}`}
                                        >
                                            {flag && (
                                                <img
                                                    src={flag}
                                                    alt={lang}
                                                    draggable="false"
                                                    className={`SettingsMenuLanguageItem-img${currentLanguage === lang.toLowerCase() ? " selected" : ""}`}
                                                />
                                            )}
                                            <div
                                                className={`SettingsMenuLanguageItem-txt${currentLanguage === lang.toLowerCase() ? " selected" : ""}`}
                                            >
                                                {lang.toUpperCase()}
                                            </div>
                                        </span>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </>
            )}

            <div
                className={`controls ${showControls && !showSettingsMenu && !error ? "show" : ""}`}
            >
                {backButton && videoReady && (
                    <div
                        className="back"
                        onClick={(e) => {
                            handleControlClick(e);
                        }}
                        onDoubleClick={(e) => e.stopPropagation()}
                    >
                        <div onClick={backButton} style={{ cursor: "pointer" }}>
                            <FaArrowLeft />
                            <span>Saisons</span>
                        </div>
                    </div>
                )}
                {videoReady &&
                    openingTime != [0, 0] &&
                    videoRef.current.currentTime < openingTime[1] &&
                    videoRef.current.currentTime >= openingTime[0] && (
                        <div className="skipOpening">
                            <div
                                onClick={(e) => {
                                    handleControlClick(e);
                                    goToPosition(openingTime[1]);
                                }}
                                onDoubleClick={(e) => e.stopPropagation()}
                            >
                                Skip Opening
                            </div>
                        </div>
                    )}
                {!showControlVolume &&
                    videoReady &&
                    !showDataNext &&
                    !showReproductionList && (
                        <div className="line-reproduction">
                            <input
                                type="range"
                                value={progress}
                                className="progress-bar"
                                max={duration}
                                onClick={(e) => {
                                    handleControlClick(e);
                                }}
                                onDoubleClick={(e) => e.stopPropagation()}
                                onChange={(e) => goToPosition(+e.target.value)}
                                title=""
                                style={{
                                    "--progress": `${(progress * 100) / duration}%`,
                                    "--primaryColor": primaryColor,
                                }}
                            />
                            <span>{secondsToHms(duration - progress)}</span>
                        </div>
                    )}

                <div className="controls-content">
                    <div className="start">
                        <div
                            className="item-control"
                            onClick={(e) => {
                                handleControlClick(e);
                            }}
                            onDoubleClick={(e) => e.stopPropagation()}
                        >
                            {!playing && videoReady && (
                                <div className="IconSvg">
                                    <FaPlay onClick={() => play()} />
                                </div>
                            )}
                            {playing && videoReady && (
                                <div className="IconSvg">
                                    <FaPause onClick={() => play()} />
                                </div>
                            )}
                        </div>

                        {videoReady && (
                            <div
                                className="item-control"
                                onClick={(e) => {
                                    handleControlClick(e);
                                }}
                                onDoubleClick={(e) => e.stopPropagation()}
                            >
                                <div className="IconSvg">
                                    <FaUndoAlt
                                        onClick={() => previousSeconds(5)}
                                    />
                                </div>
                            </div>
                        )}
                        {videoReady && (
                            <div
                                className="item-control"
                                onClick={(e) => {
                                    handleControlClick(e);
                                }}
                                onDoubleClick={(e) => e.stopPropagation()}
                            >
                                <div className="IconSvg">
                                    <FaRedoAlt
                                        onClick={() => nextSeconds(10)}
                                    />
                                </div>
                            </div>
                        )}

                        {!muted && (
                            <div
                                className="item-control"
                                onClick={(e) => {
                                    handleControlClick(e);
                                }}
                                onDoubleClick={(e) => e.stopPropagation()}
                                onMouseLeave={() => setShowControlVolume(false)}
                                style={{
                                    "--primaryColor": primaryColor,
                                    "--percentVolume": `${volume}%`,
                                }}
                            >
                                {showControlVolume && (
                                    <div className="volume-controller">
                                        <div className="box-connector" />
                                        <div className="box">
                                            <input
                                                type="range"
                                                min={0}
                                                max={100}
                                                value={
                                                    videoRef.current?.volume
                                                        ? videoRef.current
                                                              .volume * 100
                                                        : volume
                                                }
                                                onChange={(e) =>
                                                    setVolumeAction(
                                                        Number(e.target.value),
                                                    )
                                                }
                                                title=""
                                            />
                                        </div>
                                    </div>
                                )}

                                <div
                                    onMouseEnter={() =>
                                        setShowControlVolume(true)
                                    }
                                    onClick={() => setMuttedAction(true)}
                                >
                                    <div className="IconSvg">
                                        {getVolumeIcon()}
                                    </div>
                                </div>
                            </div>
                        )}

                        {muted && (
                            <div
                                className="item-control"
                                onClick={(e) => {
                                    handleControlClick(e);
                                }}
                                onDoubleClick={(e) => e.stopPropagation()}
                            >
                                <div className="IconSvg">
                                    <FaVolumeMute
                                        onClick={() => setMuttedAction(false)}
                                    />
                                </div>
                            </div>
                        )}
                        <div className="item-control info-video">
                            <span className="info-first">{titleMedia}</span>
                            <span className="info-secund">
                                {extraInfoMedia}
                            </span>
                        </div>
                    </div>

                    <div className="end">
                        {onNextClick && dataNext?.title && (
                            <div
                                className="item-control"
                                onClick={(e) => {
                                    handleControlClick(e);
                                }}
                                onDoubleClick={(e) => e.stopPropagation()}
                            >
                                <div
                                    className="next-tooltip"
                                    data-tooltip={
                                        dataNext?.title || "Épisode suivant"
                                    }
                                    onMouseEnter={() => setShowDataNext(true)}
                                    onMouseLeave={() => setShowDataNext(false)}
                                >
                                    <div className="IconSvg">
                                        <FaStepForward onClick={onNextClick} />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div
                            className="item-control"
                            onMouseLeave={() => setShowReproductionList(false)}
                            onClick={(e) => {
                                handleControlClick(e);
                            }}
                            onDoubleClick={(e) => e.stopPropagation()}
                        >
                            {showReproductionList && (
                                <div className="item-list-reproduction-box">
                                    <div className="box-connector" />
                                    <div className="item-list-reproduction-container">
                                        <div>
                                            <div className="title">
                                                Playlist
                                            </div>
                                            <div
                                                ref={listReproduction}
                                                className="list-list-reproduction scroll-clean-player"
                                            >
                                                {reprodutionList.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className={`item-list-reproduction${item.playing ? " selected" : ""}`}
                                                        onClick={() =>
                                                            onClickItemListReproduction &&
                                                            onClickItemListReproduction(
                                                                item.id,
                                                                item.playing,
                                                            )
                                                        }
                                                    >
                                                        <div className="bold">
                                                            {item.name}
                                                        </div>
                                                        {item.percent && (
                                                            <div className="percent" />
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                            {reprodutionList?.length > 1 && (
                                <div className="IconSvg">
                                    <FaClone
                                        onMouseEnter={() =>
                                            setShowReproductionList(true)
                                        }
                                    />
                                </div>
                            )}
                        </div>

                        {videoReady && (
                            <div
                                className="item-control"
                                onClick={(e) => {
                                    handleControlClick(e);
                                }}
                                onDoubleClick={(e) => e.stopPropagation()}
                            >
                                <div className="IconSvg">
                                    <MdPictureInPictureAlt
                                        onClick={togglePiP}
                                    />
                                </div>
                            </div>
                        )}

                        {onDownloadClick && videoReady && (
                            <div
                                className="item-control"
                                onClick={(e) => {
                                    handleControlClick(e);
                                }}
                                onDoubleClick={(e) => e.stopPropagation()}
                            >
                                <div className="IconSvg">
                                    <FaDownload onClick={onDownloadClick} />
                                </div>
                            </div>
                        )}
                        {settingsEnabled && (
                            <div
                                className="item-control"
                                onClick={(e) => {
                                    e?.stopPropagation();
                                    setShowSettingsMenu(!showSettingsMenu);
                                    videoRef.current.pause();
                                }}
                            >
                                <div className="IconSvg">
                                    <LuSlidersHorizontal />
                                </div>
                            </div>
                        )}

                        <div
                            className="item-control"
                            onClick={(e) => {
                                handleControlClick(e);
                            }}
                            onDoubleClick={(e) => e.stopPropagation()}
                        >
                            {!fullScreen && (
                                <div className="IconSvg">
                                    <FaExpand onClick={enterFullScreen} />
                                </div>
                            )}
                            {fullScreen && (
                                <div className="IconSvg">
                                    <FaCompress onClick={exitFullScreen} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
