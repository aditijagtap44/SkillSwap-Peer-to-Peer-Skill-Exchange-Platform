import { useState } from 'react';
import { HiStar } from 'react-icons/hi2';

/**
 * Interactive star rating input (or display-only)
 * @param {number} value - Current rating value
 * @param {function} onChange - Callback when rating changes (omit for display-only)
 * @param {number} size - Star size (default: 6)
 */
export default function StarRating({ value = 0, onChange, size = 6 }) {
  const [hoveredStar, setHoveredStar] = useState(0);
  const interactive = typeof onChange === 'function';

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = interactive
          ? star <= (hoveredStar || value)
          : star <= Math.round(value);

        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange(star)}
            onMouseEnter={() => interactive && setHoveredStar(star)}
            onMouseLeave={() => interactive && setHoveredStar(0)}
            className={`transition-transform ${
              interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'
            }`}
          >
            <HiStar
              className={`w-${size} h-${size} transition-colors ${
                filled ? 'text-yellow-400' : 'text-gray-300'
              }`}
              style={{ width: `${size * 4}px`, height: `${size * 4}px` }}
            />
          </button>
        );
      })}
    </div>
  );
}
