import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CAMBODIA_PLACES } from './data/places'
import PlaceCard from './PlaceCard'
import { getInitialPlacesPage, syncPlacesPageParam } from '../../utils/urlParams'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

const STATUS_RANK = {
  confirmed: 0,
  unconfirmed: 1,
  unannounced: 2,
}

function getPlaceStatus(place) {
  if (place.status && STATUS_RANK[place.status] !== undefined) return place.status
  return place.confirmed ? 'confirmed' : 'unannounced'
}

function matchesQuery(place, normalizedQuery) {
  if (!normalizedQuery) return true
  const haystacks = [
    ...Object.values(place.province || {}),
    ...Object.values(place.venue || {}),
    ...Object.values(place.description || {}),
    ...Object.values(place.socialNote || {}),
    place.sourceName || '',
    place.id,
    place.provinceId || '',
  ]
  return haystacks.some(
    (value) => typeof value === 'string' && value.toLowerCase().includes(normalizedQuery),
  )
}

function readIsDesktopOrTablet() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true
  }
  return window.matchMedia('(min-width: 640px)').matches
}

function getVisiblePageItems(current, total) {
  if (total <= 5) {
    return Array.from({ length: total }, (_, idx) => idx + 1)
  }
  if (current <= 3) {
    return [1, 2, 3, 4, 'ellipsis-end', total]
  }
  if (current >= total - 2) {
    return [1, 'ellipsis-start', total - 3, total - 2, total - 1, total]
  }
  return [1, 'ellipsis-start', current - 1, current, current + 1, 'ellipsis-end', total]
}

export default function CountdownPlaces() {
  const { t, i18n } = useTranslation()
  const lang = i18n.resolvedLanguage || i18n.language || 'km'
  const reducedMotion = usePrefersReducedMotion()
  const sectionRef = useRef(null)

  const [query, setQuery] = useState('')
  const [selectedProvince, setSelectedProvince] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isDesktopOrTablet, setIsDesktopOrTablet] = useState(readIsDesktopOrTablet)
  const [currentPage, setCurrentPage] = useState(() => getInitialPlacesPage())

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined
    }
    const mq = window.matchMedia('(min-width: 640px)')
    const onChange = (event) => setIsDesktopOrTablet(event.matches)
    setIsDesktopOrTablet(mq.matches)
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    }
    mq.addListener(onChange)
    return () => mq.removeListener(onChange)
  }, [])

  const pageSize = isDesktopOrTablet ? 6 : 4

  // Sort once: confirmed first, then not confirmed, then not announced yet.
  const sortedPlaces = useMemo(() => {
    return CAMBODIA_PLACES.map((place, index) => ({ place, index }))
      .sort((a, b) => {
        const rankDiff = STATUS_RANK[getPlaceStatus(a.place)] - STATUS_RANK[getPlaceStatus(b.place)]
        return rankDiff !== 0 ? rankDiff : a.index - b.index
      })
      .map((item) => item.place)
  }, [])

  const provinceOptions = useMemo(() => {
    const map = new Map()
    for (const place of sortedPlaces) {
      const pid = place.provinceId || place.id
      if (!map.has(pid)) {
        map.set(pid, {
          id: pid,
          province: place.province,
          count: 0,
          hasConfirmed: false,
        })
      }
      const entry = map.get(pid)
      entry.count += 1
      if (getPlaceStatus(place) === 'confirmed') entry.hasConfirmed = true
    }
    return Array.from(map.values())
  }, [sortedPlaces])

  const confirmedCount = useMemo(
    () => sortedPlaces.filter((place) => getPlaceStatus(place) === 'confirmed').length,
    [sortedPlaces],
  )
  const totalPlacesCount = sortedPlaces.length

  // Search and filter run across ALL sorted places before paginating.
  const filteredPlaces = useMemo(() => {
    const q = query.trim().toLowerCase()
    return sortedPlaces.filter((place) => {
      const pid = place.provinceId || place.id
      if (selectedProvince !== 'all' && pid !== selectedProvince) return false
      if (statusFilter === 'confirmed' && getPlaceStatus(place) !== 'confirmed') return false
      return matchesQuery(place, q)
    })
  }, [sortedPlaces, query, selectedProvince, statusFilter])

  const totalFiltered = filteredPlaces.length
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize))
  const safePage = Math.min(totalPages, Math.max(1, currentPage))

  // Automatically fix invalid/out-of-range page numbers and keep ?page= in sync with the URL.
  useEffect(() => {
    if (safePage !== currentPage) {
      setCurrentPage(safePage)
    }
    syncPlacesPageParam(safePage)
  }, [safePage, currentPage])

  const startIndex = (safePage - 1) * pageSize
  const paginatedPlaces = useMemo(
    () => filteredPlaces.slice(startIndex, startIndex + pageSize),
    [filteredPlaces, startIndex, pageSize],
  )
  const rangeStart = totalFiltered === 0 ? 0 : startIndex + 1
  const rangeEnd = Math.min(totalFiltered, startIndex + pageSize)

  const pageItems = useMemo(
    () => getVisiblePageItems(safePage, totalPages),
    [safePage, totalPages],
  )

  const hasActiveFilters = Boolean(
    query.trim() || selectedProvince !== 'all' || statusFilter !== 'all',
  )

  const goToPage = (targetPage) => {
    const clamped = Math.min(totalPages, Math.max(1, targetPage))
    if (clamped === safePage) return
    setCurrentPage(clamped)
    if (sectionRef.current) {
      sectionRef.current.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      })
    }
  }

  const handleQueryChange = (value) => {
    setQuery(value)
    setCurrentPage(1)
  }

  const handleProvinceChange = (value) => {
    setSelectedProvince(value)
    setCurrentPage(1)
  }

  const handleStatusChange = (value) => {
    setStatusFilter(value)
    setCurrentPage(1)
  }

  const handleReset = () => {
    setQuery('')
    setSelectedProvince('all')
    setStatusFilter('all')
    setCurrentPage(1)
  }

  return (
    <section
      ref={sectionRef}
      id="places"
      className="scroll-mt-24 rounded-3xl border border-gold/35 bg-night-soft/55 p-4 shadow-2xl shadow-black/30 backdrop-blur-sm sm:p-7"
    >
      <div className="space-y-2 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-night-deep/75 px-3.5 py-1 text-xs font-semibold text-gold-soft">
          <span className="h-2 w-2 rounded-full bg-lotus" aria-hidden="true" />
          <span>{t('places.summary', { confirmed: confirmedCount, total: totalPlacesCount })}</span>
        </span>
        <h2 className="font-title text-2xl text-gold sm:text-3xl">{t('places.title')}</h2>
        <p className="mx-auto max-w-2xl text-sm text-paper/80 sm:text-base">
          {t('places.subtitle')}
        </p>
      </div>

      {/* Controls: Search + Province Dropdown + Quick Status Pills */}
      <div className="mt-6 space-y-3">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search input */}
          <div className="md:col-span-7">
            <label htmlFor="places-search" className="sr-only">
              {t('places.searchLabel')}
            </label>
            <div className="relative">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-night/55"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                id="places-search"
                type="search"
                value={query}
                onChange={(e) => handleQueryChange(e.target.value)}
                placeholder={t('places.searchPlaceholder')}
                className="min-h-[44px] w-full rounded-xl border border-gold/40 bg-paper py-2.5 pr-11 pl-10 text-sm text-night placeholder:text-night/45 shadow-inner focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/50 sm:text-base"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => handleQueryChange('')}
                  aria-label={t('places.clearSearch')}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg bg-night/10 px-2 py-1 text-xs font-semibold text-night/80 hover:bg-night/20"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Province filter dropdown */}
          <div className="md:col-span-5">
            <label htmlFor="places-province-filter" className="sr-only">
              {t('places.provinceFilterLabel')}
            </label>
            <select
              id="places-province-filter"
              value={selectedProvince}
              onChange={(e) => handleProvinceChange(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/40 bg-paper px-3.5 py-2.5 text-sm font-medium text-night shadow-inner focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/50 sm:text-base"
            >
              <option value="all">{t('places.allProvinces')}</option>
              {provinceOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.province[lang] || option.province.en}
                  {option.count > 1 ? ` (${option.count})` : ''}
                  {option.hasConfirmed ? ' ★' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status pills + result summary */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleStatusChange('all')}
              aria-pressed={statusFilter === 'all'}
              className={`min-h-9 rounded-full border px-3.5 py-1 text-xs font-semibold transition sm:text-sm ${
                statusFilter === 'all'
                  ? 'border-gold bg-gold text-night'
                  : 'border-paper/30 bg-night-deep/65 text-paper/85 hover:border-gold/70'
              }`}
            >
              {t('places.filterAll', { count: totalPlacesCount })}
            </button>
            <button
              type="button"
              onClick={() => handleStatusChange('confirmed')}
              aria-pressed={statusFilter === 'confirmed'}
              className={`min-h-9 rounded-full border px-3.5 py-1 text-xs font-semibold transition sm:text-sm ${
                statusFilter === 'confirmed'
                  ? 'border-lotus bg-lotus text-paper'
                  : 'border-paper/30 bg-night-deep/65 text-paper/85 hover:border-lotus/70'
              }`}
            >
              {t('places.filterConfirmed', { count: confirmedCount })}
            </button>
          </div>

          {totalFiltered > 0 && (
            <p className="text-xs text-paper/75 sm:text-sm" aria-live="polite">
              {t('places.showingRange', {
                start: rangeStart,
                end: rangeEnd,
                total: totalFiltered,
              })}
            </p>
          )}
        </div>
      </div>

      {/* Places Grid or Empty State */}
      {totalFiltered === 0 ? (
        <div className="mt-6 rounded-2xl border border-paper/15 bg-night-deep/60 px-4 py-10 text-center">
          <p className="text-sm text-paper/80 sm:text-base">{t('places.noResults')}</p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-full border border-gold bg-gold px-5 py-2 text-sm font-semibold text-night hover:bg-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {t('places.resetFilters')}
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {paginatedPlaces.map((place) => (
              <PlaceCard key={place.id} place={place} lang={lang} />
            ))}
          </div>

          {/* Pagination Controls (hidden when there is only one page) */}
          {totalPages > 1 && (
            <nav
              aria-label={t('places.paginationLabel')}
              className="mt-7 flex flex-col items-center gap-3 border-t border-gold/20 pt-5"
            >
              <div className="flex max-w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => goToPage(safePage - 1)}
                  disabled={safePage <= 1}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-paper/35 bg-night-deep/75 px-3.5 py-2 text-sm font-semibold text-paper transition hover:border-gold hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-paper/35 disabled:hover:text-paper"
                >
                  {t('places.prevPage')}
                </button>

                {pageItems.map((item) => {
                  if (typeof item === 'string') {
                    return (
                      <span
                        key={item}
                        aria-hidden="true"
                        className="inline-flex min-h-[44px] min-w-[28px] items-center justify-center text-sm font-semibold text-paper/55"
                      >
                        …
                      </span>
                    )
                  }
                  const active = item === safePage
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => goToPage(item)}
                      aria-current={active ? 'page' : undefined}
                      aria-label={t('places.goToPage', { page: item })}
                      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border px-3 py-2 text-sm font-semibold tabular-nums transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                        active
                          ? 'border-gold bg-gold font-bold text-night shadow-md shadow-gold/25'
                          : 'border-paper/35 bg-night-deep/75 text-paper hover:border-gold hover:text-gold-soft'
                      }`}
                    >
                      {item}
                    </button>
                  )
                })}

                <button
                  type="button"
                  onClick={() => goToPage(safePage + 1)}
                  disabled={safePage >= totalPages}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-paper/35 bg-night-deep/75 px-3.5 py-2 text-sm font-semibold text-paper transition hover:border-gold hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-paper/35 disabled:hover:text-paper"
                >
                  {t('places.nextPage')}
                </button>
              </div>

              <p className="text-xs text-paper/75 sm:text-sm" aria-live="polite">
                {t('places.showingRange', {
                  start: rangeStart,
                  end: rangeEnd,
                  total: totalFiltered,
                })}
              </p>
            </nav>
          )}
        </>
      )}
    </section>
  )
}
