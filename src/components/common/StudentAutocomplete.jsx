import React, { useState, useEffect, useRef, useCallback } from "react";
import { Search, Loader2, X, User } from "lucide-react";
import studentsApi from "../../api/studentsApi.js";

export default function StudentAutocomplete({
  placeholder = "Search by Student ID, Name...",
  value,
  onChange,
  onSelect,
  className = "",
  initialValue = "",
}) {
  const [searchTerm, setSearchTerm] = useState(value !== undefined ? value : initialValue);
  const [results, setResults] = useState([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef(null);
  const listRef = useRef(null);
  const abortControllerRef = useRef(null);

  // Sync with value prop if controlled
  useEffect(() => {
    if (value !== undefined) {
      setSearchTerm(value);
    }
  }, [value]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch student suggestions (paginated, 10 per page)
  const fetchSuggestions = useCallback(
    async (query, page, isAppend = false) => {
      if (!query || query.trim().length < 2) {
        setResults([]);
        setHasMore(false);
        setIsOpen(false);
        return;
      }

      // Cancel prior pending request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      if (isAppend) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const res = await studentsApi.getAutocomplete({
          query,
          pageNumber: page,
          pageSize: 10,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        if (res.success && res.data) {
          const items = res.data.items || [];
          setResults((prev) => (isAppend ? [...prev, ...items] : items));
          setHasMore(items.length === 10);
          setIsOpen(true);
        } else {
          if (!isAppend) setResults([]);
          setHasMore(false);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          // Network or server error
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [],
  );

  // Debounce typing (250ms)
  useEffect(() => {
    setPageNumber(1);
    setHighlightedIndex(-1);

    const timer = setTimeout(() => {
      if (searchTerm && searchTerm.trim().length >= 2) {
        fetchSuggestions(searchTerm, 1, false);
      } else {
        setResults([]);
        setIsOpen(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchTerm, fetchSuggestions]);

  // Handle scroll for infinite pagination (10 per page)
  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (
      scrollHeight - scrollTop <= clientHeight + 25 &&
      hasMore &&
      !loadingMore &&
      !loading
    ) {
      const nextPage = pageNumber + 1;
      setPageNumber(nextPage);
      fetchSuggestions(searchTerm, nextPage, true);
    }
  };

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen || results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0 && results[highlightedIndex]) {
        handleSelect(results[highlightedIndex]);
      } else {
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleInputChange = (e) => {
    const newVal = e.target.value;
    setSearchTerm(newVal);
    if (onChange) {
      onChange(newVal);
    }
  };

  const handleSelect = (student) => {
    const text = student.studentId || student.fullName;
    setSearchTerm(text);
    setIsOpen(false);
    if (onSelect) {
      onSelect(student);
    } else if (onChange) {
      onChange(text);
    }
  };

  const handleClear = () => {
    setSearchTerm("");
    setResults([]);
    setIsOpen(false);
    if (onSelect) {
      onSelect(null);
    } else if (onChange) {
      onChange("");
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Input Field */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => {
            if (results.length > 0) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-8 pr-8 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-sm transition"
        />

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {loading && (
            <Loader2 className="w-3.5 h-3.5 text-indigo-500 animate-spin" />
          )}
          {searchTerm && !loading && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md transition"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Paginated Autocomplete Dropdown List */}
      {isOpen && (
        <div
          ref={listRef}
          onScroll={handleScroll}
          className="absolute z-50 mt-1.5 w-full max-h-60 overflow-y-auto rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl divide-y divide-slate-100 dark:divide-slate-800/60"
        >
          {results.length === 0 && !loading ? (
            <div className="p-3 text-center text-xs text-slate-500">
              No students found matching "{searchTerm}"
            </div>
          ) : (
            results.map((student, idx) => {
              const isHighlighted = idx === highlightedIndex;
              return (
                <div
                  key={student.userId || idx}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(student);
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`p-2.5 flex items-center justify-between cursor-pointer transition text-xs ${
                    isHighlighted
                      ? "bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-800 dark:text-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                      {student.fullName?.[0] || <User className="w-3.5 h-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold truncate">
                        {student.fullName}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono truncate">
                        {student.studentId}{" "}
                        {student.medRegNo ? `• ${student.medRegNo}` : ""}
                      </p>
                    </div>
                  </div>

                  {student.faculty && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 shrink-0">
                      {student.faculty}
                    </span>
                  )}
                </div>
              );
            })
          )}

          {/* Infinite Scroll Loader at bottom */}
          {loadingMore && (
            <div className="p-2 text-center text-xs text-indigo-500 flex items-center justify-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Loading more students...</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
