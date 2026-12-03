import React, { useContext, useState, useRef, useEffect } from "react";
import styles from "./UserProfile.module.css";
import { EditIcon } from "@utils/dispatchers/Icons";
import { usePresenceState, setHidden } from "@services/social/presence";
import { social } from "@services/social/socialRepository";
import { supabase, getUserId } from "@services/supabase/Client";
import { UserContext } from "@context/user-context/UserContext";
import EditImg from "@layouts/dropdown/user/components/profile-editor/components/edit-img/EditImg";
const UserProfile = ({ cover }) => {
    const { username, displayName, profileImage } = useContext(UserContext);
    const { activity, page, pending, hidden } = usePresenceState();
    const [custom, setCustom] = useState(null);
    const [showMenu, setShowMenu] = useState(false);
    const [cropSrc, setCropSrc] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const fileRef = useRef(null);
    const menuRef = useRef(null);
    useEffect(() => {
        setHidden(false);
    }, []);
    useEffect(() => {
        getUserId()
            .then((id) =>
                supabase
                    .from("profiles")
                    .select("banner_url")
                    .eq("id", id)
                    .maybeSingle(),
            )
            .then(({ data }) => setCustom(data?.banner_url ?? null));
    }, []);
    useEffect(() => {
        if (!showMenu) return;
        const close = (e) => {
            if (!menuRef.current?.contains(e.target)) setShowMenu(false);
        };
        const esc = (e) => e.key === "Escape" && setShowMenu(false);
        document.addEventListener("mousedown", close);
        window.addEventListener("keydown", esc);
        return () => {
            document.removeEventListener("mousedown", close);
            window.removeEventListener("keydown", esc);
        };
    }, [showMenu]);

    const pickBanner = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            setCropSrc(reader.result);
            setCrop({ x: 0, y: 0 });
            setZoom(1);
        };
        reader.readAsDataURL(file);
        e.target.value = null;
    };
    const saveBanner = async (dataUrl) => {
        try {
            setCustom(await social.setBanner(await getUserId(), dataUrl));
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className={`${styles.Container}`}>
            <div className={styles.CoverMask}>
                <img
                    src={custom ?? cover}
                    className={styles.Cover}
                    draggable="false"
                />
            </div>
            <div className={styles.ElementsContainer}>
                <div className={styles.BannerContainer}>
                    <div className={styles.ProfileContainer}>
                        <div className={styles.ProfileImgContainer}>
                            <img
                                src={profileImage}
                                className={styles.ProfileImg}
                                draggable="false"
                            />
                        </div>
                        <div
                            className={`${styles.PrecenseIcon} ${hidden ? styles.Hidden : ""}`}
                        ></div>
                    </div>
                    <div>
                        <div className={styles.AnimeTitle}>{displayName}</div>
                        <h2 className={styles.AltTitles}>{`${username}`}</h2>
                    </div>
                    <div
                        className={styles.EditIconContainer}
                        ref={menuRef}
                        onClick={() => setShowMenu((v) => !v)}
                    >
                        <EditIcon className={styles.EditIcon} />
                        {showMenu && (
                            <div
                                className={styles.EditMenu}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    className={styles.EditOption}
                                    onClick={() => {
                                        fileRef.current.click();
                                        setShowMenu(false);
                                    }}
                                >
                                    Modifier l’image
                                </button>
                                {custom && (
                                    <button
                                        className={styles.EditOption}
                                        onClick={() => {
                                            saveBanner(null);
                                            setShowMenu(false);
                                        }}
                                    >
                                        Supprimer l’image
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={pickBanner}
                    />
                </div>
            </div>
            {cropSrc && (
                <EditImg
                    imageSrc={cropSrc}
                    setImageSrc={setCropSrc}
                    crop={crop}
                    setCrop={setCrop}
                    zoom={zoom}
                    setZoom={setZoom}
                    onSave={saveBanner}
                    setIsCropping={() => {}}
                    aspect={4}
                    shape="rect"
                    maxWidth={1600}
                />
            )}
        </div>
    );
};
export default UserProfile;
