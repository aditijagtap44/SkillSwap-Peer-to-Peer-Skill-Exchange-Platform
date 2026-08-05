// Heroicons video camera icon for meeting link buttons
import { HiVideoCamera } from 'react-icons/hi2';

/**
 * MessageBubble — renders a single chat message with different styling
 * depending on whether it was sent by the current user (right-aligned, indigo)
 * or received (left-aligned, white with border).
 *
 * Features:
 *  - Detects meeting links (Google Meet, Zoom, Teams) and renders a
 *    prominent "Join Meeting" button below the message.
 *  - Converts all URLs in the message into clickable links.
 *  - Shows timestamp and read receipt indicators (✓ sent, ✓✓ read).
 *
 * @param {object} message - Message object with content, created_at, is_read, sender_id
 * @param {boolean} isOwn - Whether the current user sent this message
 */
export default function MessageBubble({ message, isOwn }) {
  // Format timestamp to show only hours and minutes (e.g., "2:30 PM")
  const time = new Date(message.created_at).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Regex to detect meeting service URLs (Google Meet, Zoom, Microsoft Teams)
  const meetPattern = /(https:\/\/(meet\.google\.com|zoom\.us|teams\.microsoft\.com)\/[^\s]+)/gi;
  const meetMatch = message.content.match(meetPattern);
  const hasMeetLink = meetMatch && meetMatch.length > 0;

  /**
   * renderContent — processes message text to convert URLs into clickable links.
   * Meeting URLs are displayed as "Join Meeting" text, regular URLs show the full URL.
   * Non-URL text is rendered as plain spans.
   */
  const renderContent = (text) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);

    return parts.map((part, i) => {
      if (urlRegex.test(part)) {
        urlRegex.lastIndex = 0;
        const isMeet = /meet\.google\.com|zoom\.us|teams\.microsoft\.com/i.test(part);
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className={`underline ${isOwn ? 'text-indigo-200' : 'text-indigo-600'} hover:opacity-80`}
          >
            {isMeet ? '🔗 Join Meeting' : part}
          </a>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    // Message row — aligned right for own messages, left for received
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-[70%] ${isOwn ? 'order-2' : 'order-1'}`}>
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
            isOwn
              ? 'bg-indigo-600 text-white rounded-br-md'
              : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md shadow-sm'
          }`}
        >
          {renderContent(message.content)}
        </div>

        {hasMeetLink && (
          <a
            href={meetMatch?.[0]}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 mt-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              isOwn
                ? 'bg-green-500 text-white hover:bg-green-600'
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            <HiVideoCamera className="w-3.5 h-3.5" />
            Join Meeting
          </a>
        )}

        <div className={`flex items-center gap-1.5 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
          <span className="text-[10px] text-gray-400">{time}</span>
          {isOwn && (
            <span className="text-[10px]">
              {message.is_read ? (
                <span className="text-blue-500">✓✓</span>
              ) : (
                <span className="text-gray-400">✓</span>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
