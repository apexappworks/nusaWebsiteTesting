'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/lib/i18n/routing';
import { useSearchParams } from 'next/navigation';
import { Filter, SlidersHorizontal, X, Search } from 'lucide-react';
import BikeCard from './BikeCard';
import { Bike } from '@/lib/types';
import { useBikes, BikeData } from '@/lib/hooks/useBikes';

const ITEMS_PER_PAGE = 12;
const BIKE_TYPES = ['scooter', 'moped', 'standard', 'sports', 'touring'];
const AREAS = ['Kuta', 'Senggigi', 'Mataram'];
const RATINGS = [
  { value: 'all', label: 'All' },
  { value: '3', label: '3+' },
  { value: '4', label: '4+' },
  { value: '4.5', label: '4.5+' },
];

export default function ExploreContent() {
  const t = useTranslations('explore');
  const tTypes = useTranslations('bikeTypes');
  const tSort = useTranslations('sort');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 100]);
  const [selectedArea, setSelectedArea] = useState<string>('all');
  const [minRating, setMinRating] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('relevance');
  const [showFilters, setShowFilters] = useState(false);
  const [displayCount, setDisplayCount] = useState(ITEMS_PER_PAGE);
  
  // Fetch bikes from Firestore with search filter
  const { bikes: firestoreBikes, loading: isLoading, error } = useBikes(searchQuery);

  // Initialize from URL on mount
  useEffect(() => {
    const search = searchParams.get('search') || '';
    const types = searchParams.get('types')?.split(',').filter(Boolean) || [];
    const minPrice = parseInt(searchParams.get('minPrice') || '0');
    const maxPrice = parseInt(searchParams.get('maxPrice') || '100');
    const area = searchParams.get('area') || 'all';
    const rating = searchParams.get('rating') || 'all';
    const sort = searchParams.get('sort') || 'relevance';
    const count = parseInt(searchParams.get('count') || String(ITEMS_PER_PAGE));

    setSearchQuery(search);
    setSelectedTypes(types);
    setPriceRange([minPrice, maxPrice]);
    setSelectedArea(area);
    setMinRating(rating);
    setSortBy(sort);
    setDisplayCount(count);
  }, [searchParams]);

  // Update URL when filters change
  const updateURL = (updates: Record<string, string | string[]>) => {
    const params = new URLSearchParams(searchParams.toString());
    
    Object.entries(updates).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        if (value.length > 0) {
          params.set(key, value.join(','));
        } else {
          params.delete(key);
        }
      } else if (value && value !== 'all' && value !== '0' && value !== '100') {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    router.push(`${pathname}?${params.toString()}` as any, { scroll: false });
  };

  const toggleType = (type: string) => {
    const newTypes = selectedTypes.includes(type)
      ? selectedTypes.filter(t => t !== type)
      : [...selectedTypes, type];
    setSelectedTypes(newTypes);
    updateURL({ types: newTypes });
  };

  const handlePriceChange = (index: 0 | 1, value: number) => {
    const newRange: [number, number] = [...priceRange] as [number, number];
    newRange[index] = value;
    if (newRange[0] <= newRange[1]) {
      setPriceRange(newRange);
      updateURL({ minPrice: String(newRange[0]), maxPrice: String(newRange[1]) });
    }
  };

  const handleAreaChange = (area: string) => {
    setSelectedArea(area);
    updateURL({ area });
  };

  const handleRatingChange = (rating: string) => {
    setMinRating(rating);
    updateURL({ rating });
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    updateURL({ sort });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    updateURL({ search: value });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTypes([]);
    setPriceRange([0, 100]);
    setSelectedArea('all');
    setMinRating('all');
    setSortBy('relevance');
    setDisplayCount(ITEMS_PER_PAGE);
    router.push(pathname as any);
  };

  const hasActiveFilters = searchQuery.trim() !== '' ||
    selectedTypes.length > 0 || 
    priceRange[0] > 0 || 
    priceRange[1] < 100 || 
    selectedArea !== 'all' || 
    minRating !== 'all';

  // Filter and sort bikes
  const filteredAndSortedBikes = useMemo(() => {
    let filtered = firestoreBikes.filter((bike: BikeData) => {
      // Type filter
      if (selectedTypes.length > 0 && bike.type && !selectedTypes.includes(bike.type)) {
        return false;
      }
      
      // Price filter
      const price = bike.dailyPriceEUR || bike.pricePerDay || 0;
      if (price < priceRange[0] || price > priceRange[1]) {
        return false;
      }
      
      // Area filter
      if (selectedArea !== 'all' && bike.area !== selectedArea) {
        return false;
      }
      
      // Rating filter
      if (minRating !== 'all') {
        const minRatingNum = parseFloat(minRating);
        if (!bike.rating || bike.rating < minRatingNum) {
          return false;
        }
      }
      
      return true;
    });

    // Sort
    switch (sortBy) {
      case 'priceAsc':
        filtered.sort((a: BikeData, b: BikeData) => (a.dailyPriceEUR || 0) - (b.dailyPriceEUR || 0));
        break;
      case 'priceDesc':
        filtered.sort((a: BikeData, b: BikeData) => (b.dailyPriceEUR || 0) - (a.dailyPriceEUR || 0));
        break;
      case 'ratingDesc':
        filtered.sort((a: BikeData, b: BikeData) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'relevance':
      default:
        // Keep original order
        break;
    }

    return filtered;
  }, [firestoreBikes, selectedTypes, priceRange, selectedArea, minRating, sortBy]);

  const displayedBikes = filteredAndSortedBikes.slice(0, displayCount);
  const hasMore = displayCount < filteredAndSortedBikes.length;

  const loadMore = () => {
    const newCount = displayCount + ITEMS_PER_PAGE;
    setDisplayCount(newCount);
    updateURL({ count: String(newCount) });
  };

  return (
    <div className="min-h-screen bg-bg py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-text mb-2">{t('title')}</h1>
          <p className="text-muted text-sm sm:text-base">{t('subtitle')}</p>
        </div>

        {/* Search Bar */}
        <div className="mb-4 sm:mb-6">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-muted" size={18} />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 bg-card border border-border rounded-lg text-text placeholder-muted focus:outline-none focus:ring-2 focus:ring-ocean focus:border-transparent text-sm sm:text-base"
            />
            {searchQuery && (
              <button
                onClick={() => handleSearchChange('')}
                className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-muted hover:text-text transition-colors"
              >
                <X size={18} />
              </button>
            )}
          </div>
          {searchQuery && (
            <p className="text-center text-xs sm:text-sm text-muted mt-2">
              Searching for: <span className="text-ocean font-medium">{searchQuery}</span>
            </p>
          )}
        </div>

        {/* Mobile Filter Toggle */}
        <div className="lg:hidden mb-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-card border border-border rounded-lg text-text font-medium hover:bg-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
            aria-expanded={showFilters}
          >
            <Filter size={20} />
            {t('filters')} {hasActiveFilters && `(${selectedTypes.length + (priceRange[0] > 0 || priceRange[1] < 100 ? 1 : 0) + (selectedArea !== 'all' ? 1 : 0) + (minRating !== 'all' ? 1 : 0)})`}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-8">
          {/* Filters Sidebar */}
          <aside className={`lg:w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="lg:sticky lg:top-20 space-y-4 sm:space-y-6">
              <div className="bg-card border border-border rounded-xl p-4 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-text flex items-center gap-2">
                    <SlidersHorizontal size={20} />
                    {t('filters')}
                  </h2>
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="text-sm text-ocean hover:text-turquoise transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded px-1"
                    >
                      {t('clearAll')}
                    </button>
                  )}
                </div>

                {/* Bike Type */}
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-text mb-3">{t('bikeType')}</h3>
                  <div className="flex flex-wrap gap-2">
                    {BIKE_TYPES.map(type => (
                      <button
                        key={type}
                        onClick={() => toggleType(type)}
                        aria-pressed={selectedTypes.includes(type)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean ${
                          selectedTypes.includes(type)
                            ? 'bg-ocean text-white'
                            : 'bg-surface border border-border text-text hover:bg-hover'
                        }`}
                      >
                        {tTypes(type)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-text mb-3">{t('priceRange')}</h3>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="minPrice" className="text-xs text-muted mb-1 block">
                        {t('minPrice')}
                      </label>
                      <input
                        id="minPrice"
                        type="range"
                        min="0"
                        max="100"
                        value={priceRange[0]}
                        onChange={(e) => handlePriceChange(0, parseInt(e.target.value))}
                        className="w-full accent-ocean focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={priceRange[0]}
                      />
                      <div className="text-sm text-text font-medium mt-1">€{priceRange[0]}</div>
                    </div>
                    <div>
                      <label htmlFor="maxPrice" className="text-xs text-muted mb-1 block">
                        {t('maxPrice')}
                      </label>
                      <input
                        id="maxPrice"
                        type="range"
                        min="0"
                        max="100"
                        value={priceRange[1]}
                        onChange={(e) => handlePriceChange(1, parseInt(e.target.value))}
                        className="w-full accent-ocean focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean rounded"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={priceRange[1]}
                      />
                      <div className="text-sm text-text font-medium mt-1">€{priceRange[1]}</div>
                    </div>
                  </div>
                </div>

                {/* Area */}
                <div className="mb-6">
                  <label htmlFor="area" className="text-sm font-semibold text-text mb-3 block">
                    {t('area')}
                  </label>
                  <select
                    id="area"
                    value={selectedArea}
                    onChange={(e) => handleAreaChange(e.target.value)}
                    className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-ocean"
                  >
                    <option value="all">{t('allAreas')}</option>
                    {AREAS.map(area => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>

                {/* Rating */}
                <div>
                  <label htmlFor="rating" className="text-sm font-semibold text-text mb-3 block">
                    {t('minRating')}
                  </label>
                  <select
                    id="rating"
                    value={minRating}
                    onChange={(e) => handleRatingChange(e.target.value)}
                    className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-text focus:outline-none focus:ring-2 focus:ring-ocean"
                  >
                    {RATINGS.map(rating => (
                      <option key={rating.value} value={rating.value}>
                        {rating.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">
            {/* Error State */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 mb-6">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <X className="text-red-600" size={24} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-red-800 dark:text-red-200 font-semibold mb-2">
                      Unable to Load Bikes
                    </h3>
                    <p className="text-red-700 dark:text-red-300 text-sm mb-4">
                      {error}. This might be due to:
                    </p>
                    <ul className="text-red-700 dark:text-red-300 text-sm list-disc list-inside space-y-1 mb-4">
                      <li>Firestore connection issue</li>
                      <li>Missing Firebase configuration</li>
                      <li>No bikes have been added yet</li>
                    </ul>
                    <button
                      onClick={() => window.location.reload()}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                    >
                      Reload Page
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Sort & Results Count */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="text-sm text-muted">
                {isLoading ? t('loading') : `${filteredAndSortedBikes.length} ${t('results')}`}
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="sort" className="text-sm text-muted">
                  {tSort('label')}:
                </label>
                <select
                  id="sort"
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="px-3 py-2 bg-surface border border-border rounded-lg text-text text-sm focus:outline-none focus:ring-2 focus:ring-ocean"
                >
                  <option value="relevance">{tSort('relevance')}</option>
                  <option value="priceAsc">{tSort('priceAsc')}</option>
                  <option value="priceDesc">{tSort('priceDesc')}</option>
                  <option value="ratingDesc">{tSort('ratingDesc')}</option>
                </select>
              </div>
            </div>

            {/* Loading Skeletons */}
            {isLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="bg-card border border-border rounded-xl overflow-hidden animate-pulse">
                    <div className="h-40 sm:h-48 bg-surface"></div>
                    <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                      <div className="h-3 sm:h-4 bg-surface rounded w-3/4"></div>
                      <div className="h-2 sm:h-3 bg-surface rounded w-1/2"></div>
                      <div className="h-2 sm:h-3 bg-surface rounded w-full"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Bikes Grid */}
            {!isLoading && displayedBikes.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {displayedBikes.map(bike => (
                  <BikeCard key={bike.id} bike={bike as any as Bike} />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!isLoading && filteredAndSortedBikes.length === 0 && (
              <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-surface rounded-full mb-4">
                  <X size={32} className="text-muted" />
                </div>
                <h3 className="text-xl font-bold text-text mb-2">{t('noResults')}</h3>
                <p className="text-muted mb-6">{t('noResultsDesc')}</p>
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-gradient-nusa text-white rounded-lg font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
                >
                  {t('clearFilters')}
                </button>
              </div>
            )}

            {/* Load More */}
            {!isLoading && hasMore && (
              <div className="text-center mt-8">
                <button
                  onClick={loadMore}
                  className="px-8 py-3 bg-card border border-border text-text rounded-lg font-semibold hover:bg-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ocean"
                >
                  {t('loadMore')} ({filteredAndSortedBikes.length - displayCount} {t('remaining')})
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
