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
    function onOtherDropdownOpen(event: Event) {
      const openId = (event as CustomEvent<string>).detail
      if (openId !== menuId) setMenuOpen(false)
    }

    document.addEventListener('nav-dropdown-open', onOtherDropdownOpen)
    return () => {
      document.removeEventListener('nav-dropdown-open', onOtherDropdownOpen)
    }
  }, [menuId])

  useEffect(() => {
    if (!menuOpen) return

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node
      // Ignore other nav controls so accordion clicks aren't stolen by layout shift
      if (rootRef.current?.contains(target)) return
      if ((target as Element).closest?.('.nav')) return
      setMenuOpen(false)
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

  function toggleMenu() {
    setMenuOpen((open) => {
      const next = !open
      if (next) {
        document.dispatchEvent(
          new CustomEvent('nav-dropdown-open', { detail: menuId }),
        )
      }
      return next
    })
  }

  return (
    <div
      ref={rootRef}
      className={menuOpen ? 'nav-dropdown is-open' : 'nav-dropdown'}
      onMouseEnter={() => {
        if (isDesktop) {
          document.dispatchEvent(
            new CustomEvent('nav-dropdown-open', { detail: menuId }),
          )
          setMenuOpen(true)
        }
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
        onClick={toggleMenu}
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
