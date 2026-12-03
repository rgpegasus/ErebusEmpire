import React, { useEffect, useState } from "react";
import styles from "./AddFriend.module.css";
import { social } from "@services/social/socialRepository";
export const AddFriend = ({ setShowAddFriend, relations, addFriend}) => {
    const [users, setUsers] = useState(null);
    const [searchUsersValue, setSearchUsersValue] = useState("");
    
    useEffect(() => {
        const q = searchUsersValue.trim().replace(/^@/, "");
        if (q.length < 2) {
            setUsers(null);
            return;
        }
        const t = setTimeout(
            () => social.search(q).then(setUsers).catch(console.error),
            300,
        );
        return () => clearTimeout(t);
    }, [searchUsersValue]);
    const relationOf = (userId) => {
        const r = relations.find((x) => x.user_id === userId);
        if (!r) return "none";
        if (r.status === "accepted") return "friend";
        return r.outgoing ? "sent" : "received";
    };

    return (
        <div onClick={() => setShowAddFriend(false)} className={styles.Overlay}>
            <div className={styles.Container} onClick={(e) => e.stopPropagation()}>
                <div>Ajouter des amis</div><div>Rechercher un utilisateur pour l'ajouter en ami.</div>
                <input
                    type="text"
                    placeholder="Chercher"
                    value={searchUsersValue}
                    onChange={(e) => setSearchUsersValue(e.target.value)}
                    className={styles.SearchInput}
                />
                {users?.map((user) => {
                    const relation = relationOf(user.id);
                    if (relation === "friend") return null;
                    return (
                        <div key={user.id}>
                            <div>{user.username}</div>
                            {relation === "none" && (
                                <div onClick={() => addFriend(user.id)}>Ajouter</div>
                            )}
                            {relation === "sent" && <div>Demande envoyée</div>}
                            {relation === "received" && (
                                <div onClick={() => addFriend(user.id)}>Accepter</div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
