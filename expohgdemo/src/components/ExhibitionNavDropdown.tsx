import { useEffect, useId, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from '../i18n/I18nContext'
import {
  EXHIBITION_SECTIONS,
  exhibitionPath,
} from '../lib/exhibitionSections'

const DESKTOP_MQ = '(min-width: 48rem)'

function useIsDesktopNav() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(DESKTOP_MQ).matches : false,
  )

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MQ)
    const onChange = () => setIsDesktop(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return isDesktop
}

export function ExhibitionNavDropdown() {
  const { t } = useTranslation()
  const location = useLocation()
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const isDesktop = useIsDesktopNav()
  const [menuOpen, setMenuOpen] = useState(false)
  const isActive = location.pathname.startsWith('/exhibition')

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div
      ref={rootRef}
      className={menuOpen ? 'nav-dropdown is-open' : 'nav-dropdown'}
      onMouseEnter={() => {
        if (isDesktop) setMenuOpen(true)
      }}
      onMouseLeave={() => {
        if (isDesktop) closeMenu()
      }}
    >
      <button
        type="button"
        className={isActive ? 'nav-dropdown__trigger is-active' : 'nav-dropdown__trigger'}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-controls={menuId}
        onClick={() => setMenuOpen((open) => !open)}
      >
        {t.nav.exhibition}
        <span className="nav-dropdown__caret" aria-hidden="true" />
      </button>

      <ul id={menuId} className="nav-dropdown__menu" role="menu" hidden={!menuOpen}>
        {EXHIBITION_SECTIONS.map(({ slug, labelKey }) => (
          <li key={slug} role="none">
            <NavLink
              to={exhibitionPath(slug)}
              role="menuitem"
              className={({ isActive: isLinkActive }) =>
                isLinkActive ? 'is-active' : undefined
              }
              onClick={closeMenu}
            >
              {t.nav[labelKey]}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
