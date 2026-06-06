'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpDown, Search } from 'lucide-react';

export default function DataTable({
  headers = [],
  data = [],
  pagination = { page: 1, limit: 10, total: 0, pages: 1 },
  onPageChange,
  onSearch,
  onSort,
  filters = [],
  onFilterChange,
  renderRow
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState('');
  const [sortOrder, setSortOrder] = useState('asc'); // asc or desc
  const [activeFilters, setActiveFilters] = useState({});

  // Debounce search input
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (onSearch) {
        onSearch(searchTerm);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleSortClick = (key) => {
    const nextOrder = sortKey === key && sortOrder === 'asc' ? 'desc' : 'asc';
    setSortKey(key);
    setSortOrder(nextOrder);
    if (onSort) {
      onSort(`${key}:${nextOrder}`);
    }
  };

  const handleFilterClick = (key, value) => {
    const updated = { ...activeFilters, [key]: value };
    setActiveFilters(updated);
    if (onFilterChange) {
      onFilterChange(key, value);
    }
  };

  return (
    <div className="w-full bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
      {/* Table controls */}
      <div className="p-4 border-b border-slate-800/80 bg-slate-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        {onSearch !== undefined && (
          <div className="relative max-w-sm w-full">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-all"
              placeholder="Search directory..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {filters.map((f) => (
            <select
              key={f.key}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-blue-500/50 cursor-pointer"
              value={activeFilters[f.key] || ''}
              onChange={(e) => handleFilterClick(f.key, e.target.value)}
            >
              <option value="">All {f.label}</option>
              {f.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ))}
        </div>
      </div>

      {/* Table grid */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-950/50 border-b border-slate-800 text-slate-400 font-semibold text-xs uppercase tracking-wider">
              {headers.map((h) => (
                <th key={h.key} className="px-6 py-4">
                  {h.sortable ? (
                    <button
                      onClick={() => handleSortClick(h.key)}
                      className="flex items-center gap-1.5 hover:text-slate-100 focus:outline-none cursor-pointer"
                    >
                      {h.label}
                      <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
                    </button>
                  ) : (
                    <span>{h.label}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40 text-slate-300">
            {data.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="px-6 py-10 text-center text-slate-500 text-xs italic">
                  No records matching the current parameters.
                </td>
              </tr>
            ) : (
              data.map((row, index) => renderRow(row, index))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && pagination.pages > 1 && (
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/15 flex items-center justify-between text-xs text-slate-400">
          <div>
            Showing <span className="text-slate-200">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
            <span className="text-slate-200">
              {Math.min(pagination.page * pagination.limit, pagination.total)}
            </span>{' '}
            of <span className="text-slate-200">{pagination.total}</span> entries
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="p-1.5 bg-slate-950 border border-slate-850 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-30 disabled:hover:bg-slate-950 disabled:cursor-not-allowed cursor-pointer transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2">
              Page <span className="text-slate-200 font-semibold">{pagination.page}</span> of{' '}
              <span className="text-slate-200 font-semibold">{pagination.pages}</span>
            </span>
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
              className="p-1.5 bg-slate-950 border border-slate-855 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-100 disabled:opacity-30 disabled:hover:bg-slate-950 disabled:cursor-not-allowed cursor-pointer transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
