import { useEffect, useRef } from 'react';
import { Bot } from 'lucide-react';
import { useChatStore } from '../stores/chatStore';
import { ChatBubble, EmptyState, Spinner } from '../components/ui';
import ChatInput from '../components/ui/ChatInput';

const ChatPage = () => {
  const { messages, isLoading, isSending, loadHistory, sendMessage } = useChatStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSending]);

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-8rem)] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 ? (
          <EmptyState
            icon="..."
            title="Start a conversation"
            description="Ask what to watch, update progress, or get recommendations."
          />
        ) : (
          <div className="mx-auto w-full max-w-[1400px] space-y-4">
            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} />
            ))}

            {isSending && (
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--primary)/0.1)] text-[var(--color-primary)]">
                  <Bot size={16} />
                </div>
                <div className="rounded-2xl rounded-tl-sm border border-[var(--color-border)] bg-[var(--color-secondary)] px-4 py-3">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--color-text-muted)]" style={{ animationDelay: '0ms' }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--color-text-muted)]" style={{ animationDelay: '150ms' }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--color-text-muted)]" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="border-t border-[var(--color-border)] bg-[var(--color-card)] p-4">
        <div className="mx-auto w-full max-w-[1400px]">
          <ChatInput
            onSend={sendMessage}
            disabled={isSending}
            placeholder="Type a message..."
          />
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
