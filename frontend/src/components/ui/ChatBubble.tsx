import { Bot, User } from 'lucide-react';
import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';
import { cn } from '../../utils/cn';
import type { ChatMessage } from '../../types';

interface ChatBubbleProps {
  message: ChatMessage;
}

const ChatBubble = ({ message }: ChatBubbleProps) => {
  const isUser = message.role === 'user';

  return (
    <div className={cn('mb-4 flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <div className={cn('flex max-w-[70%] items-start gap-3', isUser && 'flex-row-reverse')}>
        {!isUser && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--primary)/0.1)] text-[var(--color-primary)]">
            <Bot size={16} />
          </div>
        )}

        <div>
          <div
            className={cn(
              'rounded-2xl px-4 py-3',
              isUser
                ? 'rounded-tr-sm bg-[var(--color-primary)] text-[var(--color-background)]'
                : 'rounded-tl-sm bg-[var(--color-secondary)] text-[var(--color-text)]'
            )}
          >
            {isUser ? (
              <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
            ) : (
              <div className="text-sm break-words">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkBreaks]}
                  components={{
                    p: ({ children }: { children?: ReactNode }) => (
                      <p className="mb-2 last:mb-0">{children}</p>
                    ),
                    ul: ({ children }: { children?: ReactNode }) => (
                      <ul className="mb-2 list-disc pl-5 last:mb-0">{children}</ul>
                    ),
                    ol: ({ children }: { children?: ReactNode }) => (
                      <ol className="mb-2 list-decimal pl-5 last:mb-0">{children}</ol>
                    ),
                    li: ({ children }: { children?: ReactNode }) => (
                      <li className="mb-1 last:mb-0">{children}</li>
                    ),
                    strong: ({ children }: { children?: ReactNode }) => (
                      <strong className="font-semibold">{children}</strong>
                    ),
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}
          </div>

          <p
            className={cn(
              'mt-1.5 px-1 text-[10px]',
              isUser ? 'text-[hsl(var(--background)/0.6)]' : 'text-[var(--color-text-muted)]'
            )}
          >
            {new Date(message.createdAt).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>

        {isUser && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--primary)/0.1)] text-[var(--color-primary)]">
            <User size={16} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatBubble;
