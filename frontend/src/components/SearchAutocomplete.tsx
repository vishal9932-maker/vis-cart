'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Search, ChevronDown, Mic, Camera, History, TrendingUp, Sparkles, X, Loader2, ArrowRight } from 'lucide-react';
import { API_BASE } from '../lib/api';

// Trending options for empty state
const TRENDING_SEARCHES = [
    'MacBook Pro M4 Max',
    'Sony WH-1000XM5 ANC',
    'iPhone 16 Pro Max',
    'ASUS ROG Ally Z1 Extreme',
    'Bose QuietComfort Ultra',
    'Apple Watch Ultra 2'
];

interface SearchAutocompleteProps {
    onNavigate: (page: string) => void;
    currentRoute?: string;
    onVoiceSearchStart?: () => void;
    onImageSearchStart?: () => void;
}

export default function SearchAutocomplete({
    onNavigate,
    currentRoute,
    onVoiceSearchStart,
    onImageSearchStart
}: SearchAutocompleteProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchCategory, setSearchCategory] = useState('All');
    const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // Suggestions states
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);

    // Keyboard navigation focus tracking
    const [activeIndex, setActiveIndex] = useState(-1);

    // Ref caching for queries to minimize API calls
    const queryCache = useRef<Record<string, string[]>>({});

    // DOM Element refs
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    // Initial state sync with route
    useEffect(() => {
        if (currentRoute && currentRoute.startsWith('search?')) {
            const params = new URLSearchParams(currentRoute.substring(currentRoute.indexOf('?') + 1));
            const q = params.get('q') || params.get('query');
            const cat = params.get('category');
            if (q) setSearchQuery(q);
            if (cat) {
                // Capitalize first letter of category
                setSearchCategory(cat.charAt(0).toUpperCase() + cat.slice(1));
            } else {
                setSearchCategory('All');
            }
        } else if (currentRoute === 'home') {
            setSearchQuery('');
            setSearchCategory('All');
        }
    }, [currentRoute]);

    // Load recent searches from localStorage on mount
    useEffect(() => {
        const stored = localStorage.getItem('novacart_recent_searches');
        if (stored) {
            try {
                setRecentSearches(JSON.parse(stored));
            } catch (e) {
                console.error(e);
            }
        }
    }, []);

    // Save recent search helper
    const saveRecentSearch = useCallback((query: string) => {
        const cleanQuery = query.trim();
        if (!cleanQuery) return;

        setRecentSearches(prev => {
            const index = prev.indexOf(cleanQuery);
            let updated = [...prev];
            if (index > -1) {
                updated.splice(index, 1);
            }
            updated = [cleanQuery, ...updated].slice(0, 5); // Limit to 5 queries
            localStorage.setItem('novacart_recent_searches', JSON.stringify(updated));
            return updated;
        });
    }, []);

    // Remove single recent search helper
    const removeRecentSearch = useCallback((e: React.MouseEvent, item: string) => {
        e.stopPropagation();
        setRecentSearches(prev => {
            const updated = prev.filter(r => r !== item);
            localStorage.setItem('novacart_recent_searches', JSON.stringify(updated));
            return updated;
        });
        // Refocus on input to keep autocomplete active
        inputRef.current?.focus();
    }, []);

    // Clear all recent searches
    const clearAllRecentSearches = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
        setRecentSearches([]);
        localStorage.removeItem('novacart_recent_searches');
        inputRef.current?.focus();
    }, []);

    // API Suggestions Fetching with Debounce & Cancellation
    useEffect(() => {
        const query = searchQuery.trim();
        if (query.length < 1) {
            setSuggestions([]);
            setIsLoading(false);
            setError(null);
            return;
        }

        // Cancel previous request if any
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        setError(null);

        // Check Cache first
        const cacheKey = `${query.toLowerCase()}#${searchCategory.toLowerCase()}`;
        if (queryCache.current[cacheKey]) {
            setSuggestions(queryCache.current[cacheKey]);
            setIsLoading(false);
            return;
        }

        setIsLoading(true);

        // Created debounced task
        const delayTimer = setTimeout(async () => {
            const controller = new AbortController();
            abortControllerRef.current = controller;

            try {
                let url = `${API_BASE}/api/v1/search/suggestions?q=${encodeURIComponent(query)}`;
                if (searchCategory !== 'All') {
                    url += `&category=${encodeURIComponent(searchCategory.toLowerCase())}`;
                }

                const response = await fetch(url, { signal: controller.signal });

                if (!response.ok) {
                    throw new Error('Server returned an error');
                }
                const data = await response.json();

                if (data.status === 'success' && Array.isArray(data.suggestions)) {
                    // Update states & cache
                    queryCache.current[cacheKey] = data.suggestions;
                    setSuggestions(data.suggestions);
                } else {
                    setSuggestions([]);
                }
            } catch (err: any) {
                if (err.name !== 'AbortError') {
                    // Use local mock suggestions as robust fallback
                    const localMocks = [
                        'iPhone 15 Pro Max Titanium',
                        'iPhone 16 Pro Max 256GB',
                        'MacBook Pro M3 Max 16"',
                        'MacBook Pro 16" M4 Max',
                        'Sony WH-CH720N Noise Cancel Headphones',
                        'Sony WH-1000XM5 Wireless ATC',
                        'ASUS ROG Ally AMD Z1 Extreme',
                        'Bose QuietComfort Ultra ANC',
                        'Apple Watch Ultra 2 (Alpine)'
                    ];

                    const filtered = localMocks.filter(item =>
                        item.toLowerCase().includes(query.toLowerCase())
                    );
                    queryCache.current[cacheKey] = filtered;
                    setSuggestions(filtered);
                }
            } finally {
                if (controller === abortControllerRef.current) {
                    setIsLoading(false);
                }
            }
        }, 300);

        return () => {
            clearTimeout(delayTimer);
        };
    }, [searchQuery, searchCategory]);

    // Reset active navigation item when suggestions change
    useEffect(() => {
        const timeout = window.setTimeout(() => setActiveIndex(-1), 0);
        return () => window.clearTimeout(timeout);
    }, [suggestions, searchQuery, isDropdownOpen]);

    // Handle Form/Search Submission
    const triggerSearch = useCallback((queryToSubmit: string, categoryToSubmit: string = searchCategory) => {
        const cleanQuery = queryToSubmit.trim();
        saveRecentSearch(cleanQuery);
        setIsDropdownOpen(false);
        inputRef.current?.blur();

        let path = 'search';
        const queryParams: string[] = [];

        if (cleanQuery) {
            queryParams.push(`q=${encodeURIComponent(cleanQuery)}`);
        }
        if (categoryToSubmit !== 'All') {
            queryParams.push(`category=${encodeURIComponent(categoryToSubmit.toLowerCase())}`);
        }

        if (queryParams.length > 0) {
            path += `?${queryParams.join('&')}`;
        }
        onNavigate(path);
    }, [searchCategory, onNavigate, saveRecentSearch]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        triggerSearch(searchQuery);
    };

    // Click outside handler
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsDropdownOpen(false);
                setIsCategoryMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Combine suggestions based on suggestions vs trending/history list
    const visibleSuggestionsList = useMemo(() => {
        if (searchQuery.trim().length > 0) {
            return suggestions;
        }
        return [];
    }, [searchQuery, suggestions]);

    // Autoscroll logic for keyboard navigation
    useEffect(() => {
        if (activeIndex >= 0 && listRef.current) {
            const activeElement = listRef.current.querySelector('[data-active="true"]') as HTMLElement;
            if (activeElement) {
                const listHeight = listRef.current.clientHeight;
                const elementTop = activeElement.offsetTop;
                const elementHeight = activeElement.clientHeight;

                if (elementTop + elementHeight > listRef.current.scrollTop + listHeight) {
                    listRef.current.scrollTop = elementTop + elementHeight - listHeight;
                } else if (elementTop < listRef.current.scrollTop) {
                    listRef.current.scrollTop = elementTop;
                }
            }
        }
    }, [activeIndex]);

    // Keyboard Keydown controls!
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!isDropdownOpen) {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                setIsDropdownOpen(true);
            }
            return;
        }

        // Suggestions length + extra recent items if empty
        const isQueryEmpty = searchQuery.trim().length === 0;
        const totalNavigableLines = isQueryEmpty
            ? (recentSearches.length + TRENDING_SEARCHES.length)
            : visibleSuggestionsList.length;

        if (totalNavigableLines === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setActiveIndex(prev => (prev + 1) % totalNavigableLines);
                break;
            case 'ArrowUp':
                e.preventDefault();
                setActiveIndex(prev => (prev - 1 + totalNavigableLines) % totalNavigableLines);
                break;
            case 'Enter':
                e.preventDefault();
                if (activeIndex > -1) {
                    if (isQueryEmpty) {
                        // Navigating inside Recent/Trending lists
                        if (activeIndex < recentSearches.length) {
                            const val = recentSearches[activeIndex];
                            setSearchQuery(val);
                            triggerSearch(val);
                        } else {
                            const val = TRENDING_SEARCHES[activeIndex - recentSearches.length];
                            setSearchQuery(val);
                            triggerSearch(val);
                        }
                    } else {
                        // Suggestion click
                        const selectedVal = visibleSuggestionsList[activeIndex];
                        if (selectedVal) {
                            setSearchQuery(selectedVal);
                            triggerSearch(selectedVal);
                        }
                    }
                } else {
                    // Regular form submit
                    triggerSearch(searchQuery);
                }
                break;
            case 'Escape':
                e.preventDefault();
                setIsDropdownOpen(false);
                inputRef.current?.blur();
                break;
            case 'Tab':
                // Close dropdown on blur/tabbing away
                setIsDropdownOpen(false);
                break;
            default:
                break;
        }
    };

    // Text matching highlighter logic
    const highlightQueryText = (itemText: string, queryText: string) => {
        if (!queryText.trim()) return <span>{itemText}</span>;

        const index = itemText.toLowerCase().indexOf(queryText.toLowerCase());
        if (index === -1) return <span>{itemText}</span>;

        const leftSegment = itemText.substring(0, index);
        const matchSegment = itemText.substring(index, index + queryText.length);
        const rightSegment = itemText.substring(index + queryText.length);

        return (
            <span>
                {leftSegment}
                <strong className="text-pink-500 font-extrabold">{matchSegment}</strong>
                {rightSegment}
            </span>
        );
    };

    return (
        <div
            ref={containerRef}
            className="relative flex-1 max-w-3xl w-full z-40"
        >
            {/* Form Wrap */}
            <form
                onSubmit={handleSubmit}
                className="flex w-full items-center bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus-within:border-violet-500 focus-within:ring-2 focus-within:ring-violet-500/20 rounded-xl overflow-hidden shadow-2xl transition duration-300"
            >
                {/* Category Dropdown */}
                <div className="relative shrink-0 border-r border-zinc-850">
                    <button
                        type="button"
                        onClick={() => {
                            setIsCategoryMenuOpen(!isCategoryMenuOpen);
                            setIsDropdownOpen(false); // close autocomplete to focus on categories
                        }}
                        className="flex items-center space-x-1.5 px-4 py-3 bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold tracking-wide text-zinc-400 hover:text-white transition duration-200 focus:outline-none"
                    >
                        <span>{searchCategory}</span>
                        <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
                    </button>

                    {/* Categories Dropdown Floating List */}
                    {isCategoryMenuOpen && (
                        <div className="absolute top-[48px] left-0 w-48 bg-[#111111] border border-zinc-800 rounded-lg p-1 shadow-2xl z-50 animate-scale-in">
                            {['All', 'Smartphones', 'Laptops', 'Audio', 'Gaming', 'Televisions', 'Wearables'].map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => {
                                        setSearchCategory(cat);
                                        setIsCategoryMenuOpen(false);
                                        // Auto focus & re-trigger search query under category
                                        inputRef.current?.focus();
                                        setIsDropdownOpen(true);
                                    }}
                                    className="w-full text-left px-3.5 py-2.5 text-xs text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition duration-150"
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Input Wrap */}
                <div className="flex-1 flex items-center relative py-1 md:w-auto">
                    <input
                        ref={inputRef}
                        type="text"
                        role="combobox"
                        aria-expanded={isDropdownOpen}
                        aria-autocomplete="list"
                        aria-controls="novacart-suggestions-list"
                        aria-haspopup="listbox"
                        aria-activedescendant={
                            activeIndex > -1
                                ? `suggestion-item-${activeIndex}`
                                : undefined
                        }
                        placeholder="Search across 250,000+ premium electronics, gadgets and reviews..."
                        value={searchQuery}
                        onFocus={() => {
                            setIsDropdownOpen(true);
                            setIsCategoryMenuOpen(false);
                        }}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setIsDropdownOpen(true);
                        }}
                        onKeyDown={handleKeyDown}
                        className="w-full bg-transparent px-4 py-2.5 text-xs focus:outline-none text-white font-light placeholder-zinc-600"
                    />

                    {/* Clear Text button */}
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setSuggestions([]);
                                inputRef.current?.focus();
                            }}
                            className="p-1 text-zinc-500 hover:text-zinc-300 transition duration-150 mr-1.5"
                            title="Clear search query"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}

                    {/* Microphone & Camera Tools */}
                    <div className="flex items-center space-x-2.5 pr-3.5 shrink-0 text-zinc-500 border-l border-zinc-850 pl-2.5">
                        <button
                            type="button"
                            onClick={onVoiceSearchStart}
                            className="p-1 hover:text-violet-400 transition cursor-pointer"
                            title="Search by Voice (mic)"
                        >
                            <Mic className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={onImageSearchStart}
                            className="p-1 hover:text-pink-400 transition cursor-pointer"
                            title="Search by Smart Image Analyser"
                        >
                            <Camera className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    className="px-5 py-4.5 bg-gradient-to-r from-violet-650 to-pink-650 hover:from-violet-600 hover:to-pink-600 text-white transition duration-200 cursor-pointer flex items-center justify-center shrink-0 border-l border-zinc-800"
                    aria-label="Submit search"
                >
                    <Search className="w-4 h-4" />
                </button>
            </form>

            {/* Suggestions Overlay Dropdown */}
            {isDropdownOpen && (
                <div
                    ref={listRef}
                    id="novacart-suggestions-list"
                    role="listbox"
                    aria-label="Search suggestions"
                    className="absolute top-[100%] left-0 right-0 mt-1 bg-[#111111]/95 backdrop-blur-xl border border-zinc-800 rounded-xl shadow-2xl p-3 z-[9999] max-h-[450px] overflow-y-auto space-y-3.5 scrollbar-thin animate-slide-down"
                >
                    {/* Loading Indicator */}
                    {isLoading && (
                        <div className="flex items-center justify-center space-x-2 py-4 text-xs text-zinc-500 font-light border-b border-zinc-850/50">
                            <Loader2 className="w-4 h-4 text-pink-500 animate-spin" />
                            <span>Refining suggestions...</span>
                        </div>
                    )}

                    {/* Case 1: Empty Query Input -> Show Recent Queries and Trending list */}
                    {searchQuery.trim().length === 0 ? (
                        <>
                            {/* Recent Searches */}
                            {recentSearches.length > 0 && (
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between px-2.5 py-1.5 text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                                        <span>Recent Queries</span>
                                        <button
                                            type="button"
                                            onClick={clearAllRecentSearches}
                                            className="hover:text-pink-400 text-[10px] font-bold text-zinc-500 transition duration-150"
                                        >
                                            Clear All
                                        </button>
                                    </div>
                                    <div className="space-y-0.5">
                                        {recentSearches.map((item, idx) => {
                                            const isSelected = activeIndex === idx;
                                            return (
                                                <div
                                                    key={`recent-${idx}`}
                                                    id={`suggestion-item-${idx}`}
                                                    role="option"
                                                    aria-selected={isSelected}
                                                    data-active={isSelected}
                                                    onClick={() => {
                                                        setSearchQuery(item);
                                                        triggerSearch(item);
                                                    }}
                                                    onMouseEnter={() => setActiveIndex(idx)}
                                                    className={`flex items-center justify-between w-full px-3 py-2 text-xs text-zinc-400 rounded-lg cursor-pointer transition select-none ${isSelected ? 'bg-zinc-900 border border-zinc-800 text-white' : 'hover:bg-zinc-900/40 border border-transparent'
                                                        }`}
                                                >
                                                    <div className="flex items-center space-x-2.5">
                                                        <History className="w-3.5 h-3.5 text-zinc-600" />
                                                        <span className="font-light">{item}</span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => removeRecentSearch(e, item)}
                                                        className="text-zinc-600 hover:text-red-400 p-1 text-[10px] rounded hover:bg-zinc-950 transition duration-150"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Trending Searches */}
                            <div className="space-y-1">
                                <div className="px-2.5 py-1.5 text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                                    <TrendingUp className="w-3.5 h-3.5 text-pink-500" />
                                    <span>Trending Right Now</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-1 px-1">
                                    {TRENDING_SEARCHES.map((item, idx) => {
                                        // Index mapping: offsets recent searches
                                        const globalIndex = recentSearches.length + idx;
                                        const isSelected = activeIndex === globalIndex;
                                        return (
                                            <button
                                                key={`trending-${idx}`}
                                                id={`suggestion-item-${globalIndex}`}
                                                type="button"
                                                role="option"
                                                aria-selected={isSelected}
                                                data-active={isSelected}
                                                onClick={() => {
                                                    setSearchQuery(item);
                                                    triggerSearch(item);
                                                }}
                                                onMouseEnter={() => setActiveIndex(globalIndex)}
                                                className={`w-full flex items-center space-x-2.5 text-left px-3 py-2.5 text-xs text-zinc-400 rounded-lg transition select-none ${isSelected ? 'bg-zinc-900 border border-zinc-800 text-white scale-[1.01]' : 'hover:bg-zinc-900/40 border border-transparent'
                                                    }`}
                                            >
                                                <Sparkles className="w-3.5 h-3.5 text-zinc-650" />
                                                <span className="font-light truncate">{item}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    ) : (
                        /* Case 2: Matching Queries Available */
                        <div className="space-y-1">
                            <div className="px-2.5 py-1 text-[10px] text-zinc-550 font-extrabold uppercase tracking-widest flex items-center justify-between">
                                <span>Suggested Products</span>
                                <span className="text-[9px] text-zinc-600 lowercase bg-zinc-900 px-1.5 py-0.5 rounded font-normal">
                                    in {searchCategory}
                                </span>
                            </div>

                            <div className="space-y-0.5 mt-1">
                                {visibleSuggestionsList.map((item, idx) => {
                                    const isSelected = activeIndex === idx;
                                    return (
                                        <button
                                            key={`match-${idx}`}
                                            id={`suggestion-item-${idx}`}
                                            type="button"
                                            role="option"
                                            aria-selected={isSelected}
                                            data-active={isSelected}
                                            onClick={() => {
                                                setSearchQuery(item);
                                                triggerSearch(item);
                                            }}
                                            onMouseEnter={() => setActiveIndex(idx)}
                                            className={`w-full flex items-center space-x-3 text-left px-3 py-2 text-xs text-zinc-400 rounded-lg transition select-none ${isSelected
                                                    ? 'bg-zinc-900 border border-zinc-800 text-white scale-[1.01] shadow-md'
                                                    : 'hover:bg-zinc-900/40 border border-transparent'
                                                }`}
                                        >
                                            <Search className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                                            <div className="flex-1 truncate font-light">
                                                {highlightQueryText(item, searchQuery)}
                                            </div>
                                            <ArrowRight className={`w-3.5 h-3.5 text-zinc-700 transition-transform ${isSelected ? 'translate-x-0.5 text-pink-500' : ''}`} />
                                        </button>
                                    );
                                })}

                                {/* Case 2.1: No Results Found (Matches list empty & not loading) */}
                                {!isLoading && visibleSuggestionsList.length === 0 && (
                                    <div className="py-8 px-4 text-center space-y-2 border border-zinc-900 rounded-xl bg-zinc-950/45">
                                        <span className="text-2xl block">🔍</span>
                                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">No matching results found</h4>
                                        <p className="text-[10px] text-zinc-600 font-light max-w-xs mx-auto leading-relaxed">
                                            We couldn't locate any products matching "{searchQuery}" under {searchCategory}. Press Enter to perform an aggregate store-wide keyword check.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
