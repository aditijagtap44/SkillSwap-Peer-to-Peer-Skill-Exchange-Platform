// React hook for managing component state
import { useState } from 'react';

/**
 * SearchBar — reusable search input component with filter dropdowns.
 * Provides a text search field plus two filter selectors:
 *  - Direction: filter by teachers or learners
 *  - Proficiency: filter by beginner, intermediate, or advanced
 * Calls the onSearch callback with the query and selected filters.
 *
 * @param {function} onSearch - Callback invoked with (query, { direction, proficiency })
 * @param {string} placeholder - Placeholder text for the search input
 */
export default function SearchBar({ onSearch, placeholder = 'Search skills, users...' }) {
  // Search query text
  const [query, setQuery] = useState('');
  // Filter: direction (teach/learn or empty for any)
  const [direction, setDirection] = useState('');
  // Filter: proficiency level (beginner/intermediate/advanced or empty for any)
  const [proficiency, setProficiency] = useState('');

  /**
   * handleSubmit — prevents default form submission and triggers
   * the search callback if the query is not empty.
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim(), { direction, proficiency });
    }
  };

  return (
    // Inline form layout: search input + filter dropdowns + submit button
    <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 items-end">
      {/* Main search text input */}
      <div className="flex-1 min-w-[200px]">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
      </div>

      {/* Direction filter — filter results by teachers or learners */}
      <select
        value={direction}
        onChange={(e) => setDirection(e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <option value="">Any Direction</option>
        <option value="teach">Teachers</option>
        <option value="learn">Learners</option>
      </select>

      {/* Proficiency filter — filter results by skill level */}
      <select
        value={proficiency}
        onChange={(e) => setProficiency(e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <option value="">Any Level</option>
        <option value="beginner">Beginner</option>
        <option value="intermediate">Intermediate</option>
        <option value="advanced">Advanced</option>
      </select>

      {/* Submit button */}
      <button
        type="submit"
        className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition"
      >
        Search
      </button>
    </form>
  );
}
