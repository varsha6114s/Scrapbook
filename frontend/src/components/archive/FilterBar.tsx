import React from 'react';
import { Input } from '../ui/Input';

export type SortOption = 'date' | 'title' | 'lastModified';
export type SortOrder = 'asc' | 'desc';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
  sortBy: SortOption;
  sortOrder: SortOrder;
  onSortChange: (sortBy: SortOption, sortOrder: SortOrder) => void;
  resultCount: number;
  totalCount: number;
}

const AVAILABLE_TAGS = ['travel', 'friends', 'art', 'moodboard', 'custom'];

export const FilterBar: React.FC<FilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedTags,
  onTagToggle,
  sortBy,
  sortOrder,
  onSortChange,
  resultCount,
  totalCount,
}) => {
  const handleSortChange = (newSortBy: SortOption) => {
    if (sortBy === newSortBy) {
      // Toggle order if same sort option
      onSortChange(newSortBy, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // Default to desc for new sort option
      onSortChange(newSortBy, 'desc');
    }
  };

  return (
    <div className="bg-white/40 backdrop-blur-md border-b border-white/30 p-6">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Search and Sort Row */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Search projects by title or tags..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              icon={
                <svg
                  className="w-5 h-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              }
              fullWidth
            />
          </div>

          {/* Sort Dropdown */}
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="
                px-4
                py-2
                bg-white/40
                backdrop-blur-md
                border
                border-white/30
                rounded-lg
                text-gray-800
                transition-all
                duration-200
                focus:outline-none
                focus:ring-2
                focus:ring-primary-400
                focus:border-transparent
                hover:bg-white/50
                cursor-pointer
              "
            >
              <option value="lastModified">Last Modified</option>
              <option value="date">Date Created</option>
              <option value="title">Title</option>
            </select>

            <button
              onClick={() => onSortChange(sortBy, sortOrder === 'asc' ? 'desc' : 'asc')}
              className="
                px-3
                py-2
                bg-white/40
                backdrop-blur-md
                border
                border-white/30
                rounded-lg
                text-gray-700
                hover:bg-white/50
                transition-all
                duration-200
              "
              aria-label={`Sort ${sortOrder === 'asc' ? 'ascending' : 'descending'}`}
            >
              {sortOrder === 'asc' ? (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Tag Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Filter by tags:</span>
          {AVAILABLE_TAGS.map((tag) => {
            const isSelected = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                onClick={() => onTagToggle(tag)}
                className={`
                  px-4
                  py-2
                  rounded-full
                  text-sm
                  font-medium
                  transition-all
                  duration-200
                  ${
                    isSelected
                      ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                      : 'bg-white/40 text-gray-700 hover:bg-white/60'
                  }
                  backdrop-blur-md
                  border
                  ${isSelected ? 'border-primary-400' : 'border-white/30'}
                `}
              >
                {tag}
              </button>
            );
          })}

          {/* Clear Filters */}
          {(selectedTags.length > 0 || searchQuery) && (
            <button
              onClick={() => {
                onSearchChange('');
                selectedTags.forEach((tag) => onTagToggle(tag));
              }}
              className="
                px-4
                py-2
                text-sm
                font-medium
                text-gray-600
                hover:text-gray-800
                transition-colors
                duration-200
              "
            >
              Clear all
            </button>
          )}
        </div>

        {/* Results Count */}
        <div className="text-sm text-gray-600">
          Showing {resultCount} of {totalCount} projects
        </div>
      </div>
    </div>
  );
};
