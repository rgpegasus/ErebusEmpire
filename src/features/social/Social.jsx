import React, { useCallback, useContext, useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { UserContext } from "@context/user-context/UserContext"
import BackgroundCover from "@components/background-cover/BackgroundCover"
import UserProfile from "./components/user-profile/UserProfile"
import { BannerBackground } from "@utils/dispatchers/Pictures"
import {
  SearchIcon, CloseIcon,
} from "@utils/dispatchers/Icons"
import { supabase, getUserId } from "@services/supabase/Client"
import { SYNCED_COLLECTIONS, animeData } from "@services/data/animeRepository"
import { social } from "@services/social/socialRepository"
import { usePresenceState, setHidden, setPending } from "@services/social/presence"
import styles from "./Social.module.css"


export const Social = () => {


  return (
    <div className="MainPage">
      <UserProfile cover={BannerBackground} />
      <div className={styles.Container}>

      </div>
    </div>
  )
}
