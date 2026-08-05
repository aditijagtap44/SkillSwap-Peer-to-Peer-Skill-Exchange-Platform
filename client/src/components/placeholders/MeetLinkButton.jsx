// React hook for managing button state
import { useState } from 'react';
// Heroicons for video camera and checkmark icons
import { HiVideoCamera, HiCheck } from 'react-icons/hi2';

/**
 * MeetLinkButton — generates a random Google Meet-style link and sends it
 * as a chat message via the onSendMeetLink callback. Also copies the link
 * to clipboard for convenience.
 *
 * Note: In production, this would integrate with Google Calendar API
 * to create real meeting rooms. Currently generates realistic-looking
 * dummy meet links for demonstration purposes.
 *
 * @param {function} onSendMeetLink - Callback invoked with the generated meet URL
 */
export default function MeetLinkButton({ onSendMeetLink }) {
  // Tracks whether the link was recently copied (shows "Sent!" feedback)
  const [copied, setCopied] = useState(false);

  /**
   * generateMeetLink — creates a random Google Meet URL with the format
   * meet.google.com/xxx-xxxx-xxx, sends it via callback, and copies to clipboard.
   */
  const generateMeetLink = () => {
    // Generate a dummy meet link with random character segments
    const chars = 'abcdefghijklmnopqrstuvwxyz';
    const seg = (len) => Array.from({ length: len }, () => chars[Math.floor(Math.random() * 26)]).join('');
    const link = `https://meet.google.com/${seg(3)}-${seg(4)}-${seg(3)}`;

    if (onSendMeetLink) {
      onSendMeetLink(link);
    }

    navigator.clipboard?.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <button
      onClick={generateMeetLink}
      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition"
      title="Send Google Meet link"
    >
      {copied ? (
        <><HiCheck className="w-4 h-4" /> Sent!</>
      ) : (
        <><HiVideoCamera className="w-4 h-4" /> Meet</>
      )}
    </button>
  );
}
