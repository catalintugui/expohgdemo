import { NavLink } from 'react-router-dom'
import { useTranslation } from '../i18n/I18nContext'
import { ExhibitionNavDropdown } from './ExhibitionNavDropdown'
import { LanguageSelector } from './LanguageSelector'
import { SearchExpand } from './SearchExpand'
import { WorkNavDropdown } from './WorkNavDropdown'

export function Header() {
  const { t } = useTranslation()

  return (
    <header className="header">
      <div className="container header__inner">
        <div className="header__top">
          <div className="header__search-slot">
            <NavLink to="/" className="header__title" end>
              <span>{t.architect.tagline}</span>
              <h1>{t.architect.name}</h1>
            </NavLink>
            <SearchExpand />
          </div>
          <LanguageSelector />
        </div>
        <nav className="nav" aria-label={t.nav.mainAria}>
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
