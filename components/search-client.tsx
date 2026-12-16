'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Trash2, X } from 'lucide-react';

const RECENT_KEY = 'zimflix-recent-searches';

export function SearchClient({ initialQuery = '' }: { initialQuery?: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(initialQuery);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) setRecent(parsed.filter((item): item is string => typeof item === 'string').slice(0, 6));
      }
    } catch {
      // local storage may be disabled
    }
  }, []);

  function remember(value: string) {
    const next = [value, ...recent.filter((item) => item.toLowerCase() !== value.toLowerCase())].slice(0, 6);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // no-op
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }
    remember(value);
    router.push(`/search?q=${encodeURIComponent(value)}`);
  }

  function clear() {
    setRecent([]);
    try {
      window.localStorage.removeItem(RECENT_KEY);
    } catch {
      // no-op
    }
  }

  return (
    <div className="search-client">
      <form className="search-hero-form" role="search" onSubmit={submit}>
        <Search size={20} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search films, series, creators, lessons, tracks…"
          aria-label="Search Zimflix"
          maxLength={80}
          autoComplete="off"
        />
        {query && (
          <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}>
            <X size={16} />
          </button>
        )}
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      {recent.length > 0 && (
        <div className="recent-searches">
          <span>Recent on this device</span>
          <div className="filter-chips">
            {recent.map((item) => (
              <button
                key={item}
                type="button"
                className="chip"
                onClick={() => {
                  setQuery(item);
                  router.push(`/search?q=${encodeURIComponent(item)}`);
                }}
              >
                {item}
              </button>
            ))}
            <button type="button" className="chip chip-clear" onClick={clear}>
              <Trash2 size={12} /> Clear
            </button>
          </div>
        </div>
      )}
      <p className="search-note">
        Recent searches are stored only in this browser. Search results come from the live catalogue; no suggestion is a
        fabricated title.
      </p>
    </div>
  );
}
