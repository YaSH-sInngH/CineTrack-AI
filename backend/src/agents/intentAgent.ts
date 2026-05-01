import { ChatOpenAI } from '@langchain/openai';
import { UserIntent, IntentClassificationResult } from '../types/agent.types';

const model = new ChatOpenAI({
  modelName: process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini',
  temperature: 0.1, // Lower temperature for more consistent classification
  openAIApiKey: process.env.OPENAI_API_KEY,
});

const INTENT_CLASSIFICATION_PROMPT = `You are an intent classifier for a media tracking assistant.

Classify the user's message into EXACTLY ONE of these intents:

INTENTS:
- watch_activity: User mentions watching, having watched, or wanting to add something to their list
  Examples: 
  "I watched X", "I finished X", "Add X to my watchlist", "Add X to my completed list",
  "I want to add X to my list", "Put X on my watchlist", "Mark X as completed",
  "Can you add X to my completed list", "Add X to my watching list"
  
- recommendation: User wants suggestions or recommendations
  Examples: "What should I watch?", "Recommend me something", "What's good to watch?"
  
- query: User asking about their existing lists
  Examples: "What's in my watchlist?", "Show me my completed list", "What am I watching?"
  
- preference: User expressing taste/likes/dislikes
  Examples: "I love sci-fi", "I hate horror", "I prefer anime"
  
- update: User updating PROGRESS of something ALREADY in their list (episode/season number)
  Examples: "I'm on episode 5", "I finished season 2", "Update my progress to S2E5"
  NOTE: This is ONLY for progress updates, NOT for adding to lists
  
- casual_chat: General conversation not related to media tracking

ENTITY EXTRACTION:
- mediaTitle: The specific title mentioned (e.g., "The Matrix", "Avengers", "One Piece")
- mediaType: movie, tv, or anime (infer from context; if unclear, default to "movie" for standalone films)
- status: The target status:
  * "watchlist" - when user says "want to watch", "watchlist", "plan to watch"
  * "completed" - when user says "watched", "finished", "completed", "seen"
  * "watching" - when user says "watching", "currently watching", "started"
  * "favorite" - when user says "favorite", "love it"

CRITICAL RULES:
1. "Add X to my watchlist" = watch_activity with status=watchlist (NOT update)
2. "Add X to my completed list" = watch_activity with status=completed (NOT update)  
3. "Can you add X" = watch_activity (the word "add" always means watch_activity)
4. Only use "update" intent when user mentions episode/season numbers for existing shows
5. The Matrix, Avengers, etc. = mediaType "movie" unless specified otherwise

Respond ONLY with valid JSON, no other text:
{
  "intent": "watch_activity",
  "confidence": 0.95,
  "entities": {
    "mediaTitle": "The Matrix",
    "mediaType": "movie",
    "status": "watchlist"
  },
  "reasoning": "User explicitly asked to add movie to watchlist"
}`;

export class IntentAgent {
  static normalizeStatus(raw?: string): 'watching' | 'completed' | 'watchlist' | 'dropped' | 'on_hold' | 'favorite' | undefined {
    if (!raw) return undefined;
    const lower = raw.toLowerCase().trim();

    if (
      lower.includes('watchlist') ||
      lower.includes('watch list') ||
      lower.includes('to watch') ||
      lower.includes('plan to watch')
    ) return 'watchlist';

    if (
      lower.includes('completed') ||
      lower.includes('finished') ||
      lower.includes('watched') ||
      lower.includes('seen')
    ) return 'completed';

    if (
      lower.includes('favorite') ||
      lower.includes('favourite') ||
      lower.includes('favorites') ||
      lower.includes('favourites') ||
      lower.includes('fav')
    ) return 'favorite';

    if (lower.includes('watching') || lower.includes('currently')) return 'watching';
    if (lower.includes('dropped') || lower.includes('drop')) return 'dropped';
    if (lower.includes('on hold') || lower.includes('hold') || lower.includes('paused')) return 'on_hold';

    const exact = lower as any;
    if (['watching', 'completed', 'watchlist', 'dropped', 'on_hold', 'favorite'].includes(exact)) {
      return exact;
    }
    return undefined;
  }

  static parseMediaType(userMessage: string): 'movie' | 'tv' | 'anime' | undefined {
    const lower = userMessage.toLowerCase();
    if (lower.includes('anime') || lower.includes('manga')) return 'anime';
    if (lower.includes('show') || lower.includes('series') || lower.includes('tv')) return 'tv';
    if (lower.includes('movie') || lower.includes('film')) return 'movie';
    return undefined;
  }

  static async classifyIntent(
    userMessage: string,
    context?: string
  ): Promise<IntentClassificationResult> {
    try {
      const prompt = `${INTENT_CLASSIFICATION_PROMPT}

${context ? `Context: ${context}` : ''}

User message: "${userMessage}"

JSON response:`;

      const response = await model.invoke(prompt);
      const content = response.content as string;

      // Extract JSON more robustly
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const result = JSON.parse(jsonMatch[0]);

      result.entities = result.entities || {};
      const parsedProgress = this.extractProgressFromMessage(userMessage);
      if (parsedProgress) {
        if (typeof parsedProgress.season === 'number' && typeof result.entities.season !== 'number') {
          result.entities.season = parsedProgress.season;
        }
        if (typeof parsedProgress.episode === 'number' && typeof result.entities.episode !== 'number') {
          result.entities.episode = parsedProgress.episode;
        }
      }

      if (!result.entities.mediaTitle) {
        const inferredTitle = this.extractTitleForProgressUpdate(userMessage);
        if (inferredTitle) {
          result.entities.mediaTitle = inferredTitle;
        }
      }

      // Override: if message contains "add" + list keyword, force watch_activity
      const lowerMsg = userMessage.toLowerCase();
      if (
        (lowerMsg.includes('add') || lowerMsg.includes('put') || lowerMsg.includes('mark')) &&
        (lowerMsg.includes('watchlist') || lowerMsg.includes('watch list') ||
         lowerMsg.includes('completed') || lowerMsg.includes('watching') ||
         lowerMsg.includes('favorite') || lowerMsg.includes('favourite') || lowerMsg.includes('my list'))
      ) {
        result.intent = 'watch_activity';
        result.entities.status = this.normalizeStatus(userMessage) || result.entities.status;
      }

      if (result.intent === 'query') {
        result.entities.status = this.normalizeStatus(result.entities.status || userMessage) || result.entities.status;
        result.entities.mediaType = result.entities.mediaType || this.parseMediaType(userMessage);
      }

      // Override: if message has episode/season + progress words = update
      if (
        (lowerMsg.includes('episode') || lowerMsg.includes('season') ||
         lowerMsg.match(/s\d+e\d+/i) || lowerMsg.match(/ep\s*\d+/i)) &&
        !lowerMsg.includes('add') && !lowerMsg.includes('put')
      ) {
        result.intent = 'update';
      }

      return {
        intent: result.intent as UserIntent,
        confidence: result.confidence || 0.9,
        entities: result.entities || {},
        reasoning: result.reasoning || '',
      };
    } catch (error) {
      console.error('Intent classification error:', error);
      
      // Smart fallback - parse manually
      return this.fallbackClassification(userMessage);
    }
  }

  /**
   * Manual fallback classification using keywords
   */
  private static fallbackClassification(userMessage: string): IntentClassificationResult {
    const lower = userMessage.toLowerCase();
    const parsedProgress = this.extractProgressFromMessage(userMessage);
    const inferredTitle = this.extractTitleForProgressUpdate(userMessage);

    if (parsedProgress) {
      return {
        intent: UserIntent.UPDATE,
        confidence: 0.85,
        entities: {
          mediaTitle: inferredTitle,
          season: parsedProgress.season,
          episode: parsedProgress.episode,
          mediaType: this.parseMediaType(userMessage),
        },
        reasoning: 'Fallback: detected season/episode progress update',
      };
    }
    
    // Check for add/watchlist intent
    if (
      lower.includes('add') || lower.includes('put') || lower.includes('mark') ||
      lower.includes('watchlist') || lower.includes('completed') ||
      lower.includes('watched') || lower.includes('finished')
    ) {
      let status: string = 'completed';
      status = this.normalizeStatus(userMessage) || status;

      // Try to extract title (text in quotes or after "add/watched/finished")
      let mediaTitle: string | undefined;
      const quotedMatch = userMessage.match(/"([^"]+)"/);
      if (quotedMatch) {
        mediaTitle = quotedMatch[1];
      } else {
        const patterns = [
          /add\s+(?:the\s+)?(.+?)\s+(?:to|movie|show|anime)/i,
          /(?:watched|finished|seen)\s+(?:the\s+)?(.+?)(?:\s+(?:yesterday|today|last)|\.|$)/i,
          /put\s+(?:the\s+)?(.+?)\s+(?:on|in|to)/i,
        ];
        for (const pattern of patterns) {
          const match = userMessage.match(pattern);
          if (match) {
            mediaTitle = match[1].trim();
            break;
          }
        }
      }

      return {
        intent: UserIntent.WATCH_ACTIVITY,
        confidence: 0.8,
        entities: {
          mediaTitle,
          status: status as any,
          mediaType: this.parseMediaType(userMessage) || 'movie',
        },
        reasoning: 'Fallback: detected add/watch activity keywords',
      };
    }

    if (lower.includes('recommend') || lower.includes('suggest') || lower.includes('what should')) {
      return {
        intent: UserIntent.RECOMMENDATION,
        confidence: 0.85,
        entities: {},
        reasoning: 'Fallback: detected recommendation keywords',
      };
    }

    if (lower.includes('list') || lower.includes('watching') || lower.includes('show me')) {
      return {
        intent: UserIntent.QUERY,
        confidence: 0.85,
        entities: {
          status: this.normalizeStatus(userMessage),
          mediaType: this.parseMediaType(userMessage),
        },
        reasoning: 'Fallback: detected query keywords',
      };
    }

    return {
      intent: UserIntent.CASUAL_CHAT,
      confidence: 0.7,
      entities: {},
      reasoning: 'Fallback: no specific intent detected',
    };
  }

  static isActionableIntent(intent: UserIntent): boolean {
    return [
      UserIntent.WATCH_ACTIVITY,
      UserIntent.RECOMMENDATION,
      UserIntent.QUERY,
      UserIntent.UPDATE,
      UserIntent.PREFERENCE,
    ].includes(intent);
  }

  static extractMediaTitleVariations(message: string): string[] {
    const quotedMatches = message.match(/"([^"]+)"/g);
    if (quotedMatches) {
      return quotedMatches.map((m) => m.replace(/"/g, ''));
    }
    return [];
  }

  private static extractProgressFromMessage(
    userMessage: string
  ): { season?: number; episode?: number } | null {
    const text = userMessage.toLowerCase();

    const compact = text.match(/\bs(\d+)\s*e(\d+)\b/i);
    if (compact) {
      return { season: parseInt(compact[1], 10), episode: parseInt(compact[2], 10) };
    }

    const seasonEpisode = text.match(/\bseason\s*(\d+)\s*(?:[,.\-]|\s)*(?:episode|ep)\s*(\d+)\b/i);
    if (seasonEpisode) {
      return { season: parseInt(seasonEpisode[1], 10), episode: parseInt(seasonEpisode[2], 10) };
    }

    const onlySeason = text.match(/\bseason\s*(\d+)\b/i);
    const onlyEpisode = text.match(/\b(?:episode|ep)\s*(\d+)\b/i);
    const numberBeforeEpisodes = text.match(/\b(\d+)\s+episodes?\b/i);

    if (onlySeason || onlyEpisode || numberBeforeEpisodes) {
      return {
        season: onlySeason ? parseInt(onlySeason[1], 10) : undefined,
        episode: onlyEpisode
          ? parseInt(onlyEpisode[1], 10)
          : numberBeforeEpisodes
          ? parseInt(numberBeforeEpisodes[1], 10)
          : undefined,
      };
    }

    return null;
  }

  private static extractTitleForProgressUpdate(userMessage: string): string | undefined {
    const patterns = [
      /\b(?:i am|i'm)\s+watching\s+(.+?)(?:[.!?]|$)/i,
      /\bwatching\s+(.+?)(?:\s+(?:season|episode|s\d+e\d+)|[.!?]|$)/i,
      /\bfor\s+(.+?)\s+(?:i am|i'm|im)\s+(?:currently\s+)?(?:on|at)\b/i,
      /\bi have watched\s+(.+?)\s+for\s+\d+\s+episodes?\b/i,
      /\bi watched\s+(.+?)\s+for\s+\d+\s+episodes?\b/i,
    ];

    for (const pattern of patterns) {
      const match = userMessage.match(pattern);
      if (match?.[1]) {
        const title = match[1].trim();
        if (title.length > 1) {
          return title;
        }
      }
    }

    return undefined;
  }
}
