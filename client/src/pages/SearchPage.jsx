// React hook for managing component state
import { useState } from 'react';
// API service for making authenticated HTTP requests
import api from '../services/api';
// SearchBar component \u2014 provides search input and filter controls
import SearchBar from '../components/SearchBar';
// PeerCard component \u2014 displays a matched user with their skills and connect button
import PeerCard from '../components/PeerCard';

/**
 * SearchPage \u2014 allows users to search for peers by skill name, user name,
 * or category. Results are displayed as PeerCards with match info and
 * the option to send connection requests.
 */
export default function SearchPage() {
  // Search results returned from the API
  const [results, setResults] = useState([]);
  // Loading state while search is in progress
  const [loading, setLoading] = useState(false);
  // Whether a search has been performed (to show results vs. prompt)
  const [searched, setSearched] = useState(false);
  // Error message from failed search
  const [error, setError] = useState('');

  /**
   * handleSearch \u2014 called when the user submits a search query.
   * Sends the query string and direction/proficiency filters to the
   * search API endpoint and updates the results state.
   */
  const handleSearch = async (query, filters) => {
    setLoading(true);
    setError('');
    try {
      // Build query parameters from search text and selected filters
      const params = new URLSearchParams({ q: query });
      if (filters.direction) params.append('direction', filters.direction);
      if (filters.proficiency) params.append('proficiency', filters.proficiency);

      const res = await api.get(`/search?${params}`);
      setResults(res.data.results || res.data);
      setSearched(true); // Mark that a search was performed
    } catch {
      setError('Search failed');
    } finally {
      setLoading(false);
    }
  };

  /**
   * handleConnect \u2014 sends a connection request to the specified user.
   * On success, updates the result to show a \u201cpending\u201d status.
   */
  const handleConnect = async (userId) => {
    try {
      await api.post('/connections/request', { responder_id: userId });
      // Optimistically update the UI to reflect the pending connection
      setResults(results.map((r) =>
        r.user._id === userId ? { ...r, connectionStatus: 'pending' } : r
      ));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send request');
    }
  };

  return (
    // Page container with max width and padding
    <div className="max-w-5xl mx-auto py-8 px-4">
      {/* Page heading */}
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Find Peers</h1>
      <p className="text-gray-500 mb-6">Search for users by skill, name, or category</p>

      {/* Search bar with filter dropdowns (direction, proficiency) */}
      <SearchBar onSearch={handleSearch} placeholder="Search by skill name, user name, or category..." />

      {/* Error banner \u2014 shown if the search request fails */}
      {error && <div className="bg-red-50 text-red-700 px-4 py-3 rounded mt-4 text-sm">{error}</div>}

      {/* Loading spinner while waiting for search results */}
      {loading && <div className="text-center py-12 text-gray-500">Searching...</div>}

      {/* Search results \u2014 displayed as a grid of PeerCards */}
      {!loading && searched && (
        <div className="mt-6">
          <p className="text-sm text-gray-500 mb-4">{results.length} result(s) found</p>
          <div className="grid md:grid-cols-2 gap-4">
            {results.map((result) => (
              <PeerCard
                key={result.user._id}
                user={result.user}
                matchType={result.matchType || 'THEY_HELP_ME'}
                score={result.score || 0}
                matchingSkills={result.matchingSkills}
                connectionStatus={result.connectionStatus}
                onConnect={handleConnect}
              />
            ))}
          </div>
          {/* Empty state \u2014 shown when search returns no matches */}
          {results.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              No users found matching your search. Try different keywords.
            </div>
          )}
        </div>
      )}

      {/* Initial state \u2014 shown before the user performs any search */}
      {!loading && !searched && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">Start searching to find peers</p>
          <p className="text-sm mt-1">Try searching for &quot;Python&quot;, &quot;Guitar&quot;, or &quot;React&quot;</p>
        </div>
      )}
    </div>
  );
}
