import React from "react"
import styles from "./AddFriend.module.css"

export const AddFriend = ({ setShowAddFriend }) => {
    useEffect(() => {
    const q = searchUsersValue.trim().replace(/^@/, "")
    if (q.length < 2) { setUsers(null); return }
    const t = setTimeout(() => social.search(q).then(setUsers).catch(console.error), 300)
    return () => clearTimeout(t)
  }, [searchUsersValue])
  return (
    <div
      onClick={() => setShowAddFriend(false)}
      className={styles.Overlay}
    >
      <div
        className={styles.Container}
        onClick={(e) => e.stopPropagation()}
      >
        caca
      </div>
    </div>
  )
}