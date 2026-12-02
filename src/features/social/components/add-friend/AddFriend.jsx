import React, { useEffect, useState } from "react"
import styles from "./AddFriend.module.css"
import { social } from "@services/social/socialRepository"
export const AddFriend = ({ setShowAddFriend }) => {
  const [users, setUsers] = useState(null)
  const [searchUsersValue, setSearchUsersValue] = useState("")
  
  useEffect(() => {
    const q = searchUsersValue.trim().replace(/^@/, "")
    if (q.length < 2) { setUsers(null); return }
    const t = setTimeout(() => social.search(q).then(setUsers).catch(console.error), 300)
    return () => clearTimeout(t)
  }, [searchUsersValue])
  const relationOf = (userId) => {
    const r = rows.find((x) => x.user_id === userId)
    if (!r) return "none"
    if (r.status === "accepted") return "friend" 
    return r.outgoing ? "sent" : "received"
  }
  return (
    <div
      onClick={() => setShowAddFriend(false)}
      className={styles.Overlay}
    >
      <div
        className={styles.Container}
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="text"
          placeholder="Chercher"
          value={searchUsersValue}
          onChange={(e) => setSearchUsersValue(e.target.value)}
          className={styles.SearchInput}
        />
        {users?.map((user) => {
          const relation = relationOf(user.id)
          return (
            <div key={user.id}>
              <div>{user.username}</div>
              {relation === "none" && <div onClick={() => add(user)}>Ajouter</div>}
              {relation === "friend" && <div>Déjà ami</div>}
              {relation === "sent" && <div>Demande envoyée</div>}
              {relation === "received" && <div onClick={() => add(user)}>Accepter</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}