import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

const ChatInput = ({ onSend, disabled, placeholder = 'Type a message...' }: ChatInputProps) => {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3">
      <textarea
        ref={textareaRef}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        className={cn(
          'w-full resize-none rounded-[var(--radius)] px-4 py-[11px] text-sm',
          'bg-[hsl(var(--secondary)/0.5)] text-[var(--color-text)]',
          'border border-[var(--color-border)]',
          'focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] focus:outline-none',
          'placeholder:text-[var(--color-text-muted)]',
          'max-h-32 min-h-11 overflow-y-auto',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      />
      <button
        type="submit"
        disabled={!message.trim() || disabled}
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius)]',
          'bg-[var(--color-primary)] text-[var(--color-background)]',
          'transition-opacity duration-200 ease-out hover:opacity-90',
          'disabled:opacity-40 disabled:cursor-not-allowed'
        )}
      >
        <Send size={16} />
      </button>
    </form>
  );
};

export default ChatInput;
