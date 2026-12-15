import { useEffect, useId, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from '../i18n/I18nContext'
import {
  WORK_CATEGORY_LABEL_KEYS,
  WORK_CATEGORY_SLUGS,
  WORK_PERIODS,
  type WorkPeriodSlug,
} from '../lib/workCategories'
import { workPath } from '../lib/workPaths'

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

export function WorkNavDropdown() {
  const { t } = useTranslation()
  const location = useLocation()
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const isDesktop = useIsDesktopNav()
  const [menuOpen, setMenuOpen] = useState(false)
  const [openPeriod, setOpenPeriod] = useState<WorkPeriodSlug | null>(null)
  const isActive = location.pathname.startsWith('/work')

  useEffect(() => {
    setMenuOpen(false)
    setOpenPeriod(null)
  }, [location.pathname])

  useEffect(() => {
    function onOtherDropdownOpen(event: Event) {
      const openId = (event as CustomEvent<string>).detail
      if (openId !== menuId) {
        setMenuOpen(false)
        setOpenPeriod(null)
      }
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
      setOpenPeriod(null)
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setOpenPeriod(null)
      }
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  function closeAll() {
    setMenuOpen(false)
    setOpenPeriod(null)
  }

  function toggleMenu() {
    setMenuOpen((open) => {
      const next = !open
      if (next) {
        document.dispatchEvent(
          new CustomEvent('nav-dropdown-open', { detail: menuId }),
        )
      } else {
        setOpenPeriod(null)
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
        if (isDesktop) closeAll()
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
        {t.nav.work}
        <span className="nav-dropdown__caret" aria-hidden="true" />
      </button>

      <ul id={menuId} className="nav-dropdown__menu" role="menu" hidden={!menuOpen}>
        {WORK_PERIODS.map(({ slug, labelKey }) => {
          const periodOpen = openPeriod === slug
          const submenuId = `${menuId}-${slug}`

          return (
            <li
              key={slug}
              className={
                periodOpen
                  ? 'nav-dropdown__item nav-dropdown__item--has-submenu is-open'
                  : 'nav-dropdown__item nav-dropdown__item--has-submenu'
              }
              role="none"
              onMouseEnter={() => {
                if (isDesktop) setOpenPeriod(slug)
              }}
            >
              <button
                type="button"
                className="nav-dropdown__label"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={periodOpen}
                aria-controls={submenuId}
                onClick={() =>
                  setOpenPeriod((current) => (current === slug ? null : slug))
                }
              >
                {t.nav[labelKey]}
                <span className="nav-dropdown__arrow" aria-hidden="true" />
              </button>

              <ul
                id={submenuId}
                className="nav-dropdown__submenu"
                role="menu"
                hidden={!periodOpen}
              >
                {WORK_CATEGORY_SLUGS.map((categorySlug) => (
                  <li key={categorySlug} role="none">
                    <NavLink
                      to={workPath(slug, categorySlug)}
                      role="menuitem"
                      className={({ isActive: isLinkActive }) =>
                        isLinkActive ? 'is-active' : undefined
                      }
                      onClick={closeAll}
                    >
                      {t.workCategories[WORK_CATEGORY_LABEL_KEYS[categorySlug]]}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
