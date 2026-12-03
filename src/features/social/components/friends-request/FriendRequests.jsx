import React, { useEffect, useState } from "react";
import styles from "./FriendRequests.module.css";

export const FriendRequests = ({ setShowFriendRequests, friendRequestsSent, friendRequestsReceived, removeFriend, acceptFriend }) => {
    const [friendsType, setFriendsType] = useState(null)
    useEffect(() => {
        if (friendsType === "received" && friendRequestsReceived.length === 0) {
            setFriendsType(friendRequestsSent.length > 0 ? "sent" : null);
        }

        if (friendsType === "sent" && friendRequestsSent.length === 0) {
            setFriendsType(friendRequestsReceived.length > 0 ? "received" : null);
        }

        if (!friendsType) {
            setFriendsType(
                friendRequestsReceived.length > 0 ? "received" : 
                friendRequestsSent.length > 0 ? "sent" : null
            );
        }
    }, [friendRequestsReceived, friendRequestsSent]);

    return (
        <div onClick={() => setShowFriendRequests(false)} className={styles.Overlay}>
            <div className={styles.Container} onClick={(e) => e.stopPropagation()}>
                <div>Demandes d'amis</div>
                {friendRequestsReceived?.length > 0 && (
                    <div onClick={() => setFriendsType("received")}>Recues</div>
                )}
                {friendRequestsSent?.length > 0 && (
                    <div onClick={() => setFriendsType("sent")}>En attente</div>
                )}
                {friendsType === "received" && friendRequestsReceived?.map((user) => (
                    <div key={user.friendship_id}>
                        <div>{user.username}</div>
                        <div onClick={() => removeFriend(user)}>
                            Supprimer
                        </div>
                        <div onClick={() => acceptFriend(user)}>
                            Accepter
                        </div>
                    </div>
                ))}
                {friendsType === "sent" && friendRequestsSent?.map((user) => (
                    <div key={user.friendship_id}>
                        <div>{user.username}</div>
                        <div onClick={() => removeFriend(user)}>
                            Supprimer
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
