import { ActionPlan, IntentClassificationResult, IntentEntities, UserIntent } from '../types/agent.types';

export class ActionPlanner {
  static async planAction(
    intent: IntentClassificationResult,
    userMessage: string,
    context?: any
  ): Promise<ActionPlan> {
    const lower = userMessage.toLowerCase();
    const entities: IntentEntities = intent.entities;

    // CASUAL CHAT - no action needed
    if (intent.intent === UserIntent.CASUAL_CHAT) {
      return {
        shouldAutoExecute: false,
        needsClarification: false,
        reasoning: 'Casual conversation',
      };
    }

    // PREFERENCE - always auto execute
    if (intent.intent === UserIntent.PREFERENCE) {
      return {
        shouldAutoExecute: true,
        needsClarification: false,
        reasoning: 'User expressed preference, save it',
      };
    }

    // QUERY - always auto execute
    if (intent.intent === UserIntent.QUERY) {
      return {
        shouldAutoExecute: true,
        needsClarification: false,
        suggestedAction: 'Fetch user media list',
        reasoning: 'Clear query intent',
      };
    }

    // RECOMMENDATION - always auto execute
    if (intent.intent === UserIntent.RECOMMENDATION) {
      return {
        shouldAutoExecute: true,
        needsClarification: false,
        suggestedAction: 'Generate recommendations',
        reasoning: 'User wants recommendations',
      };
    }

    // WATCH ACTIVITY
    if (intent.intent === UserIntent.WATCH_ACTIVITY) {
      const { mediaTitle } = entities;

      // No title at all - need to ask
      if (!mediaTitle) {
        return {
          shouldAutoExecute: false,
          needsClarification: true,
          clarificationQuestion: 'What movie, show, or anime would you like to add?',
          reasoning: 'No media title provided',
        };
      }

      // Has title + has status from classifier = AUTO EXECUTE
      if (entities.status) {
        return {
          shouldAutoExecute: true,
          needsClarification: false,
          suggestedAction: `Add "${mediaTitle}" to ${entities.status} list`,
          reasoning: 'Clear title and status from classifier',
        };
      }

      // Detect status from message keywords
      const detectedStatus = ActionPlanner.detectStatus(lower);
      
      if (detectedStatus) {
        entities.status = detectedStatus;
        return {
          shouldAutoExecute: true,
          needsClarification: false,
          suggestedAction: `Add "${mediaTitle}" to ${detectedStatus}`,
          reasoning: `Detected status "${detectedStatus}" from keywords`,
        };
      }

      // Generic "add" without status = default to watchlist
      if (lower.includes('add') || lower.includes('put') || lower.includes('track')) {
        entities.status = 'watchlist';
        return {
          shouldAutoExecute: true,
          needsClarification: false,
          suggestedAction: `Add "${mediaTitle}" to watchlist`,
          reasoning: 'Generic add request, defaulting to watchlist',
        };
      }

      // Truly ambiguous - only then ask
      return {
        shouldAutoExecute: false,
        needsClarification: true,
        clarificationQuestion: `Would you like to add "${mediaTitle}" to your watchlist or mark it as completed?`,
        reasoning: 'Status unclear',
      };
    }

    // UPDATE intent
    if (intent.intent === UserIntent.UPDATE) {
      const hasProgress = typeof entities.episode === 'number' || typeof entities.season === 'number';
      const hasTitle = !!entities.mediaTitle;
      const canInferFromContext = Array.isArray(context?.recentMedia) && context.recentMedia.length === 1;

      if (hasProgress && (hasTitle || canInferFromContext)) {
        return {
          shouldAutoExecute: true,
          needsClarification: false,
          suggestedAction: 'Update progress for existing show/anime',
          reasoning: hasTitle
            ? 'Progress and title present in message'
            : 'Progress present and single in-progress item available in context',
        };
      }

      return {
        shouldAutoExecute: false,
        needsClarification: true,
        clarificationQuestion:
          'Which show or anime would you like to update progress for? And what episode/season are you on?',
        reasoning: 'Need show name for progress update',
      };
    }

    // Default fallback
    return {
      shouldAutoExecute: false,
      needsClarification: false,
      reasoning: 'Unknown intent',
    };
  }

  /**
   * Detect status from message keywords - returns typed status
   */
  private static detectStatus(
    lower: string
  ): IntentEntities['status'] {
    if (
      lower.includes('watchlist') ||
      lower.includes('watch list') ||
      lower.includes('want to watch') ||
      lower.includes('plan to watch') ||
      lower.includes('gonna watch') ||
      lower.includes('going to watch')
    ) {
      return 'watchlist';
    }

    if (
      lower.includes('completed') ||
      lower.includes('finished') ||
      lower.includes('watched') ||
      lower.includes('seen') ||
      lower.includes('done with') ||
      lower.includes('already watched')
    ) {
      return 'completed';
    }

    if (
      lower.includes('watching') ||
      lower.includes('currently') ||
      lower.includes('started') ||
      lower.includes('in progress')
    ) {
      return 'watching';
    }

    if (
      lower.includes('favorite') ||
      lower.includes('favourite') ||
      lower.includes('love it') ||
      lower.includes('my fav')
    ) {
      return 'favorite';
    }

    if (
      lower.includes('dropped') ||
      lower.includes('drop') ||
      lower.includes('gave up') ||
      lower.includes('stopped watching')
    ) {
      return 'dropped';
    }

    if (lower.includes('on hold') || lower.includes('paused') || lower.includes('hold')) {
      return 'on_hold';
    }

    return undefined;
  }
}
