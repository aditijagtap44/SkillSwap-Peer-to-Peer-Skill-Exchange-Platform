/**
 * SkillChip — a small tag/badge component that displays a skill with its
 * proficiency level and optional remove button.
 *
 * Color coding:
 *  - Green: teaching skills (bg-green-100)
 *  - Blue: learning skills (bg-blue-100)
 *  - Proficiency badge uses yellow/orange/red tones for beginner/intermediate/advanced
 *
 * @param {string} name - The skill name to display
 * @param {string} proficiency - Proficiency level (beginner, intermediate, advanced)
 * @param {string} direction - Whether this is a 'teach' or 'learn' skill (determines color)
 * @param {function} onRemove - Optional callback to remove this skill (shows × button)
 */
export default function SkillChip({ name, proficiency, direction, onRemove }) {
  // Color mapping for the chip border and background based on direction
  const colors = {
    teach: 'bg-green-100 text-green-800 border-green-300',
    learn: 'bg-blue-100 text-blue-800 border-blue-300',
  };

  // Color mapping for the proficiency level badge
  const profColors = {
    beginner: 'bg-yellow-200 text-yellow-800',
    intermediate: 'bg-orange-200 text-orange-800',
    advanced: 'bg-red-200 text-red-800',
  };

  return (
    // Pill-shaped chip with skill name, proficiency badge, and optional remove button
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm ${colors[direction] || 'bg-gray-100 text-gray-800 border-gray-300'}`}>
      {/* Skill name */}
      <span className="font-medium">{name}</span>
      {/* Proficiency level badge */}
      <span className={`text-xs px-1.5 py-0.5 rounded-full ${profColors[proficiency] || ''}`}>
        {proficiency}
      </span>
      {/* Remove button — only shown when onRemove callback is provided */}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-1 text-gray-500 hover:text-red-500 transition"
          title="Remove skill"
        >
          ×
        </button>
      )}
    </span>
  );
}
