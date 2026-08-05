// React hooks for state management and side effects
import { useState, useEffect } from 'react';
// API service for making authenticated HTTP requests to the backend
import api from '../services/api';
// SkillChip component \u2014 displays a skill tag with proficiency badge and optional remove button
import SkillChip from '../components/SkillChip';

/**
 * SkillRegistrationPage \u2014 lets users manage their skills portfolio.
 * Users can add skills they can teach or want to learn, set proficiency levels,
 * and remove previously added skills. Skills are displayed in two columns:
 * teaching skills (green) and learning goals (blue).
 */
export default function SkillRegistrationPage() {
  // Skill catalog \u2014 all available skills fetched from the backend
  const [catalog, setCatalog] = useState([]);
  // User's current skills \u2014 skills the user has already added to their profile
  const [mySkills, setMySkills] = useState([]);
  // Form state for adding a new skill
  const [selectedSkill, setSelectedSkill] = useState('');  // Selected skill ID
  const [direction, setDirection] = useState('teach');      // teach or learn
  const [proficiency, setProficiency] = useState('beginner'); // skill level
  // UI state indicators
  const [loading, setLoading] = useState(true);   // Initial data loading
  const [adding, setAdding] = useState(false);     // Adding a skill in progress
  const [error, setError] = useState('');           // Error message
  const [success, setSuccess] = useState('');       // Success notification

  /**
   * useEffect \u2014 runs on component mount to fetch both the full skill catalog
   * (all available skills) and the user's currently registered skills.
   * Both requests run in parallel via Promise.all for efficiency.
   */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catalogRes, mySkillsRes] = await Promise.all([
          api.get('/skills'),           // Get all available skills from catalog
          api.get('/skills/users/skills'), // Get current user's skills
        ]);
        setCatalog(catalogRes.data);
        setMySkills(mySkillsRes.data);
      } catch {
        setError('Failed to load skills');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /**
   * handleAdd \u2014 submits a new skill to the user's profile.
   * Sends the selected skill ID, direction (teach/learn), and proficiency level
   * to the backend API. On success, appends the new skill to the local state.
   */
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!selectedSkill) return; // Guard: no skill selected

    setAdding(true);
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/skills/users/skills', {
        skill_id: selectedSkill,
        direction,
        proficiency,
      });
      // Append the newly added skill to the local list
      setMySkills([...mySkills, res.data.userSkill]);
      setSuccess('Skill added!');
      setSelectedSkill(''); // Reset selection
      setTimeout(() => setSuccess(''), 2000); // Auto-dismiss success message
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add skill');
    } finally {
      setAdding(false);
    }
  };

  /**
   * handleRemove \u2014 deletes a skill from the user's profile.
   * Sends a DELETE request and removes the skill from local state.
   */
  const handleRemove = async (userSkillId) => {
    try {
      await api.delete(`/skills/users/skills/${userSkillId}`);
      setMySkills(mySkills.filter((s) => s._id !== userSkillId));
    } catch {
      setError('Failed to remove skill');
    }
  };

  // Group the skill catalog by category for the dropdown's <optgroup> elements
  const categories = catalog.reduce((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  // Separate user's skills into teaching and learning lists for display
  const teachSkills = mySkills.filter((s) => s.direction === 'teach');
  const learnSkills = mySkills.filter((s) => s.direction === 'learn');

  // Show loading indicator while fetching initial data
  if (loading) return <div className="text-center py-12 text-gray-500">Loading...</div>;

  return (
    // Page container with max width and vertical padding
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Page heading and description */}
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Manage Your Skills</h1>
      <p className="text-gray-500 mb-8">Add skills you can teach and skills you want to learn</p>

      {/* ── Add Skill Form ── card with dropdown selectors and submit button */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-lg font-semibold mb-4">Add a Skill</h2>

        {/* Error and success notification banners */}
        {error && <div className="bg-red-50 text-red-700 px-4 py-2 rounded mb-4 text-sm">{error}</div>}
        {success && <div className="bg-green-50 text-green-700 px-4 py-2 rounded mb-4 text-sm">{success}</div>}

        {/* Form with inline layout: skill dropdown, direction, proficiency, submit */}
        <form onSubmit={handleAdd} className="flex flex-wrap gap-3 items-end">
          {/* Skill selection dropdown \u2014 grouped by category */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Skill</label>
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="">Select a skill...</option>
              {Object.entries(categories).map(([category, skills]) => (
                <optgroup key={category} label={category}>
                  {skills.map((skill) => (
                    <option key={skill._id} value={skill._id}>
                      {skill.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Direction selector \u2014 whether user wants to teach or learn this skill */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Direction</label>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="teach">I can teach</option>
              <option value="learn">I want to learn</option>
            </select>
          </div>

          {/* Proficiency level selector */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Proficiency</label>
            <select
              value={proficiency}
              onChange={(e) => setProficiency(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {/* Submit button \u2014 disabled while adding */}
          <button
            type="submit"
            disabled={adding}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {adding ? 'Adding...' : 'Add Skill'}
          </button>
        </form>
      </div>

      {/* ── My Skills Display ── two-column grid showing teach and learn skills */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Teaching skills column \u2014 green-themed */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-green-700 mb-4">
            Skills I Can Teach ({teachSkills.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {teachSkills.length > 0 ? (
              teachSkills.map((us) => (
                <SkillChip
                  key={us._id}
                  name={us.skill_id?.name || 'Unknown'}
                  proficiency={us.proficiency}
                  direction="teach"
                  onRemove={() => handleRemove(us._id)}
                />
              ))
            ) : (
              <p className="text-sm text-gray-400">No teaching skills yet. Add one above!</p>
            )}
          </div>
        </div>

        {/* Learning goals column \u2014 blue-themed */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-blue-700 mb-4">
            Skills I Want to Learn ({learnSkills.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {learnSkills.length > 0 ? (
              learnSkills.map((us) => (
                <SkillChip
                  key={us._id}
                  name={us.skill_id?.name || 'Unknown'}
                  proficiency={us.proficiency}
                  direction="learn"
                  onRemove={() => handleRemove(us._id)}
                />
              ))
            ) : (
              <p className="text-sm text-gray-400">No learning goals yet. Add one above!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
