import React, { useContext, useState, useEffect } from "react"
import { useLocation } from "react-router-dom"
import styles from "./TopBar.module.css"
import LogoErebus from "./components/logo-erebus/LogoErebus"
import SearchAnime from "@layouts/dropdown/search-anime/SearchAnime"
import UserDropdown from "@layouts/dropdown/user/User"
import { UserContext } from "@context/user-context/UserContext"

function TopBar() {
  const { toolBar } = useContext(UserContext)
  const location = useLocation()

  const [show, setShow] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const mainPage = document.querySelector(".MainPage")
    if (!mainPage) return

    let frame

    const checkScrollbar = () => {
      cancelAnimationFrame(frame)

      frame = requestAnimationFrame(() => {
        setIsScrolled(
          mainPage.scrollHeight > mainPage.clientHeight + 1
        )
      })
    }

    const mutationObserver = new MutationObserver(checkScrollbar)

    mutationObserver.observe(mainPage, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    })

    const resizeObserver = new ResizeObserver(checkScrollbar)

    resizeObserver.observe(mainPage)

    Array.from(mainPage.children).forEach((child) => {
      resizeObserver.observe(child)
    })

    window.addEventListener("resize", checkScrollbar)

    checkScrollbar()

    return () => {
      cancelAnimationFrame(frame)
      mutationObserver.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener("resize", checkScrollbar)
    }
  }, [location.pathname])

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (e.clientY <= 5) setShow(true)
      if (e.clientY > 60) setShow(false)
    }

    window.addEventListener("mousemove", handleMouseMove)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [])

  return (
    <div
      className={`
        ${styles.Container}
        ${!isScrolled ? styles.full : ""}
        ${(toolBar || show) ? styles.PinToolBar : ""}
      `}
    >
      <LogoErebus />

      <div className={styles.Categories}>
        <SearchAnime />
        <UserDropdown />
      </div>
    </div>
  )
}

export default TopBar