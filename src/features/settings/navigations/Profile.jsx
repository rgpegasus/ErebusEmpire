import React, { useState, useEffect } from "react";
import { Upload, Download, Bug, ShieldOff, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@services/supabase/Client";
import styles from "../Settings.module.css";
import { TbLogin2, TbLogout2 } from "react-icons/tb";
import { AiOutlineDatabase } from "react-icons/ai";
import { FaDev } from "react-icons/fa";

export const Profile = () => {
    const getDev = async (userId) => {
        const { data, error } = await supabase
            .from("profiles")
            .select("is_dev")
            .eq("id", userId)
            .maybeSingle();
        if (error) {
            console.error(`[profile] getDev:`, error);
            throw new Error(error.message || String(error));
        }
        return data.is_dev ?? false;
    };
    const [isDev, setDev] = useState(false);
    const [viewDev, setViewDev] = useState(
        () => sessionStorage.getItem("devTools") === "false",
    );
    const [session, setSession] = useState(null);
    useEffect(() => {
        window.api.send(viewDev ? "open-devtools" : "close-devtools");
        localStorage.setItem("devTools", String(viewDev));
    }, [viewDev]);
    const toggleDev = () => setViewDev((prev) => !prev);
    const exportData = async () => {
        const filePath = await window.api.invoke("export-data");
        if (filePath) {
            alert(`Données exportées avec succès vers ${filePath}`);
        } else {
            alert("Échec de l'exportation");
        }
    };
    const importData = async () => {
        const result = await window.api.invoke("import-data");
        if (result?.message) alert(result.message);
    };
    const navigate = useNavigate();
    useEffect(() => {
        const loadSession = async () => {
            const {
                data: { session: res },
            } = await supabase.auth.getSession();
            if (res) {
                const is_dev = await getDev(res.user.id);
                setDev(is_dev);
                if (!is_dev) {
                    setViewDev(false);
                }
            }
            setSession(res);
        };

        loadSession();
    }, []);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        navigate("/erebus-empire/home");
        localStorage.removeItem("numberStartErebus");
        setSession(null);
    };

    return (
        <div className="MainPage">
            {/* <BackgroundCover coverInfo={LoginPageBackground} whileWatching={false} isAnime={false} /> */}
            <div className={styles.Container}>
                <div className={styles.Title}>Profile</div>
                <div className={styles.Group}>
                    {!session ? (
                        <div
                            className={`${styles.Item} ${styles.Theme}`}
                            onClick={() => navigate("/erebus-empire/login")}
                        >
                            <div className={styles.ItemContainer}>
                                <div>
                                    <TbLogin2 className={styles.ItemIcon} />
                                </div>
                                <div className={styles.ItemInfo}>
                                    <span className={styles.ItemTitle}>
                                        Se connecter
                                    </span>
                                    <span className={styles.ItemSubTitle}>
                                        Connectez vous pour sauvegarder votre
                                        progression sur tous vos appareils
                                    </span>
                                </div>
                            </div>
                            <span>
                                <ChevronRight className={styles.ChevronIcon} />
                            </span>
                        </div>
                    ) : (
                        <div
                            className={`${styles.Item} ${styles.Theme}`}
                            onClick={handleSignOut}
                        >
                            <div className={styles.ItemContainer}>
                                <div>
                                    <TbLogout2 className={styles.ItemIcon} />
                                </div>
                                <div className={styles.ItemInfo}>
                                    <span className={styles.ItemTitle}>
                                        Se déconnecter
                                    </span>
                                    <span className={styles.ItemSubTitle}>
                                        Déconnectez vous de cet appareil
                                    </span>
                                </div>
                            </div>
                            <span />
                        </div>
                    )}
                    {isDev && (
                        <div className={styles.Item}>
                            <div className={styles.ItemContainer}>
                                <div>
                                    <FaDev className={styles.ItemIcon} />
                                </div>
                                <div className={styles.ItemInfo}>
                                    <span className={styles.ItemTitle}>
                                        Mode Dev
                                    </span>
                                    <span className={styles.ItemSubTitle}>
                                        Activez le mode développement pour
                                        afficher la console
                                    </span>
                                </div>
                            </div>
                            <label className={styles.Switch}>
                                <input
                                    type="checkbox"
                                    checked={viewDev}
                                    onChange={toggleDev}
                                />
                                <span className={styles.Slider}>
                                    <span className={styles.Icon} />
                                </span>
                            </label>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
