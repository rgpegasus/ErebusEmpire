import React, { useCallback, useEffect, useState, useRef } from "react";
import UserProfile from "./components/user-profile/UserProfile";
import { BannerBackground } from "@utils/dispatchers/Pictures";
import {
    SearchIcon,
    SocialIcon,
    AddUserIcon,
    NotificationIcon,
} from "@utils/dispatchers/Icons";
import { social } from "@services/social/socialRepository";
import { setPending } from "@services/social/presence";
import { AddFriend } from "./components/add-friend/AddFriend";
import { FriendRequests } from "./components/friends-request/FriendRequests";
import styles from "./Social.module.css";

const statusOf = (u) =>
    !u.is_online || Date.now() - new Date(u.last_seen_at) > 75_000
        ? "offline"
        : ["anime", "scan"].includes(u.activity?.type)
          ? "watching"
          : "online";

export const Social = () => {
    const [searchFriendsValue, setSearchFriendsValue] = useState("");
    const [friendsList, setFriendsList] = useState([]);
    const [selectedType, setSelectedType] = useState("all");
    const [friendRequestsReceived, setFriendRequestsReceived] = useState([]);
    const [friendRequestsSent, setFriendRequestsSent] = useState([]);
    const [relations, setRelations] = useState([])
    const searchInputRef = useRef(null);
    const [showAddFriend, setShowAddFriend] = useState(false);
    const [showFriendRequests, setShowFriendRequests] = useState(false);
    const load = useCallback(async () => {
        try {
            const rows = await social.list();
            setRelations(rows)
            const received = rows.filter(
                (r) => r.status === "pending" && !r.outgoing,
            );
            setFriendsList(rows.filter((r) => r.status === "accepted"));
            setFriendRequestsReceived(received);
            setFriendRequestsSent(
                rows.filter((r) => r.status === "pending" && r.outgoing),
            );
            setPending(received.length);
        } catch (e) {
            console.error(e);
        }
    }, []);

    useEffect(() => {
        load();
        const id = setInterval(load, 20_000);
        window.addEventListener("focus", load);
        return () => {
            clearInterval(id);
            window.removeEventListener("focus", load);
        };
    }, [load]);

    const search = searchFriendsValue.trim().toLowerCase();
    const matching = friendsList.filter((u) =>
        `${u.display_name} ${u.username}`.toLowerCase().includes(search),
    );
    const groups = { online: [], offline: [], watching: [] };
    matching.forEach((u) => groups[statusOf(u)].push(u));
    const TYPES = [
        [
            "all",
            "Tous",
            [...groups.watching, ...groups.online, ...groups.offline],
        ],
        ["watching", "En train de regarder", groups.watching],
        ["online", "En ligne", groups.online],
        ["offline", "Hors ligne", groups.offline],
    ];
    const shown = TYPES.find(([id]) => id === selectedType)[2];
    const removeFriend = async (friend) => {
        if (!window.confirm(`Retirer ${friend.display_name} de vos amis ?`)) return
        try {
            await social.remove(friend.friendship_id)
            await load()
    
        } catch (e) { console.error(e) }
    }
    const acceptFriend = async (friend) => {
        await social.accept(friend.friendship_id)
        await load()
    }

    const addFriend = async (userId) => {
        await social.request(userId)
        await load()
        setShowAddFriend(false)
    }
    useEffect(() => {
        console.log(friendRequestsReceived)
        if(friendRequestsReceived?.length == 0 && friendRequestsSent?.length == 0) setShowFriendRequests(false)
    }, [friendRequestsReceived?.length, friendRequestsSent?.length])
    return (
        <div className="MainPage">
            <UserProfile cover={BannerBackground} />
            <div className="Space"></div>
            <div className={styles.Container}>
                <div className={styles.MyFriendsContainer}>
                    <div className={styles.MyFriendsGroup}>
                        <SocialIcon className={styles.SocialIcon} />
                        Mes Amis
                    </div>
                    <div className={styles.MyFriendsGroup}>
                        <div
                            className={styles.ToolsContainer}
                            onClick={() => searchInputRef.current?.focus()}
                        >
                            <SearchIcon className={styles.SearchIcon} />
                            <input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Rechercher un ami..."
                                value={searchFriendsValue}
                                onChange={(e) =>
                                    setSearchFriendsValue(e.target.value)
                                }
                                className={styles.SearchInput}
                            />
                        </div>
                        <div className={`${styles.ToolsContainer} ${styles.Pointer}`} onClick={() => setShowAddFriend(true)}>
                            <AddUserIcon className={styles.SearchIcon} />
                            Ajouter des amis
                        </div>
                        {(friendRequestsReceived?.length > 0 || friendRequestsSent?.length > 0) && <div
                            className={`${styles.ToolsContainer} ${styles.Pointer} ${friendRequestsReceived.length > 0 ? styles.Notification : ""}`}
                            onClick={() => setShowFriendRequests(true)}
                        >
                            <NotificationIcon className={styles.SearchIcon} />
                            Demandes d'amis
                            {friendRequestsReceived.length > 0 && (
                                <div className={styles.NumberRequest}>
                                    {friendRequestsReceived.length}
                                </div>
                            )}
                        </div>}
                    </div>
                </div>
                <div className={styles.FriendsListContainer}>
                    {TYPES.map(([id, label, list]) => (
                        <div
                            key={id}
                            onClick={() => setSelectedType(id)}
                            className={`${styles.FriendsListItem} ${selectedType === id ? styles.Selected : ""}`}
                        >
                            {`${label} (${list.length})`}
                        </div>
                    ))}
                </div>
                {shown.map((user) => (
                    <div
                        key={user.friendship_id}
                        className={styles.FriendItemContainer}
                    >
                        <img src={user.avatar_url} />
                        <div>{user.display_name}</div>
                        <div>{user.username}</div>
                        <div>
                            {user.activity?.type ?? user.last_activity?.type}
                        </div>
                        <div onClick={() => removeFriend(user)}>Supprimer</div>
                    </div>
                ))}
            </div>
            {showAddFriend && <AddFriend setShowAddFriend={setShowAddFriend} relations={relations} addFriend={addFriend}/>}
            {showFriendRequests && <FriendRequests 
                setShowFriendRequests={setShowFriendRequests} 
                friendRequestsSent={friendRequestsSent} 
                friendRequestsReceived={friendRequestsReceived} 
                removeFriend={removeFriend}
                acceptFriend={acceptFriend}
            />}
        </div>
    );
};
