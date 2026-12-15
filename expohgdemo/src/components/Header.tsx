import { useEffect, useId, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from '../i18n/I18nContext'
import { ExhibitionNavDropdown } from './ExhibitionNavDropdown'
import { LanguageSelector } from './LanguageSelector'
import { SearchExpand } from './SearchExpand'
import { WorkNavDropdown } from './WorkNavDropdown'

export function Header() {
  const { t } = useTranslation()
  const location = useLocation()
  const navId = useId()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <header className={menuOpen ? 'header is-menu-open' : 'header'}>
      <div className="container header__inner">
        <div className="header__top">
          <button
            type="button"
            className="header__menu-toggle"
            aria-label={menuOpen ? t.nav.menuCloseAria : t.nav.menuOpenAria}
            aria-expanded={menuOpen}
            aria-controls={navId}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="header__menu-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>

          <div className="header__search-slot">
            <NavLink to="/" className="header__title" end>
              <span>{t.architect.tagline}</span>
              <h1>{t.architect.name}</h1>
            </NavLink>
          </div>

          <div className="header__actions">
            <SearchExpand />
            <LanguageSelector />
          </div>
        </div>

        <nav
          id={navId}
          className={menuOpen ? 'nav is-open' : 'nav'}
          aria-label={t.nav.mainAria}
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'is-active' : undefined)}
          >
            {t.nav.homepage}
          </NavLink>
          <ExhibitionNavDropdown />
          <WorkNavDropdown />
          <NavLink
            to="/contribute"
            className={({ isActive }) => (isActive ? 'is-active' : undefined)}
          >
            {t.nav.contribute}
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => (isActive ? 'is-active' : undefined)}
          >
            {t.nav.about}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
