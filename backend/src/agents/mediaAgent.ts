import { ChatOpenAI } from '@langchain/openai';
import { createMediaTools } from '../tools/mediaTools';
import { createPreferenceTools } from '../tools/preferenceTools';
import { createMemoryTools } from '../tools/memoryTools';
import { IntentAgent } from './intentAgent';
import { ActionPlanner } from './actionPlanner';
import { AgentContextBuilder } from './agentContext';
import { SessionMemory } from '../memory/sessionMemory';
import { SemanticMemory } from '../memory/semanticMemory';
import { UserIntent } from '../types/agent.types';
import { UserMediaRepository } from '../repositories/userMedia.repo';

const AGENT_SYSTEM_PROMPT = `You are a friendly and helpful AI assistant for tracking movies, TV shows, and anime.

Your personality:
- Enthusiastic about media and entertainment
- Conversational and natural (not robotic)
- Helpful and proactive
- Remember user preferences and context

Your capabilities:
- Track what users watch (movies, TV shows, anime)
- Manage watchlists and completed lists
- Provide personalized recommendations
- Remember user preferences and taste
- Answer questions about their media lists

Guidelines:
- When user mentions watching something, add it to their list automatically if clear
- Ask for clarification only when truly ambiguous
- Be concise but friendly
- Remember context from the conversation
- Provide specific recommendations based on their taste

Current context will be provided for each message.`;

export class MediaAgent {
  private userId: string;
  private model: ChatOpenAI;
  private tools: any[];

  constructor(userId: string) {
    this.userId = userId;

    this.model = new ChatOpenAI({
      modelName: process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini',
      temperature: 0.7,
      openAIApiKey: process.env.OPENAI_API_KEY,
    });

    this.tools = [
      ...createMediaTools(userId),
      ...createPreferenceTools(userId),
      ...createMemoryTools(userId),
    ];
  }

  async processMessage(userMessage: string): Promise<string> {
    try {
      await this.captureUserFacts(userMessage);

      const factAnswer = await this.answerFactQuestion(userMessage);
      if (factAnswer) {
        await SessionMemory.addMessage(this.userId, 'user', userMessage);
        await SessionMemory.addMessage(this.userId, 'assistant', factAnswer);
        return factAnswer;
      }

      const context = await AgentContextBuilder.buildContext(this.userId, userMessage);
      const intent = await IntentAgent.classifyIntent(
        userMessage,
        AgentContextBuilder.formatContextForPrompt(context)
      );

      console.log('Intent:', intent.intent, `(${intent.confidence})`);

      if (!IntentAgent.isActionableIntent(intent.intent)) {
        const casualResponse = await this.handleCasualChat(userMessage, context);
        await SessionMemory.addMessage(this.userId, 'user', userMessage);
        await SessionMemory.addMessage(this.userId, 'assistant', casualResponse);
        return casualResponse;
      }

      const plan = await ActionPlanner.planAction(intent, userMessage, context);
      console.log('Action Plan:', plan);

      if (plan.needsClarification) {
        await SessionMemory.setPendingAction(this.userId, {
          type: 'clarification',
          question: plan.clarificationQuestion,
          context: { intent, entities: intent.entities },
        });
        const clarification = plan.clarificationQuestion || 'Could you provide more details?';
        await SessionMemory.addMessage(this.userId, 'user', userMessage);
        await SessionMemory.addMessage(this.userId, 'assistant', clarification);
        return clarification;
      }

      const response = await this.executeAction(userMessage, context, intent);
      await SessionMemory.addMessage(this.userId, 'user', userMessage);
      await SessionMemory.addMessage(this.userId, 'assistant', response);
      return response;
    } catch (error) {
      console.error('Agent error:', error);
      return 'Sorry, I encountered an error processing your request. Could you try rephrasing that?';
    }
  }

  private async executeAction(userMessage: string, context: any, intent: any): Promise<string> {
    try {
      const { entities } = intent;

      if (intent.intent === UserIntent.WATCH_ACTIVITY) {
        return await this.handleWatchActivity(entities, userMessage);
      }
      if (intent.intent === UserIntent.QUERY) {
        return await this.handleQuery(entities, userMessage);
      }
      if (intent.intent === UserIntent.RECOMMENDATION) {
        return await this.handleRecommendation(entities, context);
      }
      if (intent.intent === UserIntent.PREFERENCE) {
        return await this.handlePreference(entities, userMessage);
      }
      if (intent.intent === UserIntent.UPDATE) {
        return await this.handleUpdate(entities, userMessage, context);
      }

      return this.handleCasualChat(userMessage, context);
    } catch (error) {
      console.error('Action execution error:', error);
      return 'I had trouble processing that. Could you try rephrasing?';
    }
  }

  private async handleWatchActivity(entities: any, userMessage: string): Promise<string> {
    try {
      let { mediaType, status } = entities;
      const titles = this.extractRequestedTitlesForWatchActivity(entities, userMessage);

      if (!titles.length) {
        return 'What would you like to add to your list?';
      }

      status = IntentAgent.normalizeStatus(status || userMessage) || 'watchlist';
      mediaType = mediaType || IntentAgent.parseMediaType(userMessage);

      const searchTool = this.tools.find((t) => t.name === 'search_media');
      if (!searchTool) {
        return 'Sorry, I had trouble searching for that. Please try again.';
      }
      const responses: string[] = [];
      for (const title of titles) {
        const singleResponse = await this.handleSingleWatchActivity(
          title,
          mediaType,
          status,
          userMessage,
          searchTool
        );
        responses.push(singleResponse);
      }

      return responses.join('\n');
    } catch (error: any) {
      console.error('Watch activity error:', error);
      return 'Sorry, I had trouble with that. Could you try again?';
    }
  }

  private async handleSingleWatchActivity(
    mediaTitle: string,
    mediaType: 'movie' | 'tv' | 'anime' | undefined,
    status: string,
    userMessage: string,
    searchTool: any
  ): Promise<string> {
    const searchResult = await searchTool.invoke({ query: mediaTitle });
    const searchData = JSON.parse(searchResult);

    if (!searchData.success || !searchData.results) {
      return `I couldn't find "${mediaTitle}". Could you check the spelling?`;
    }

    const { movies, tvShows, anime } = searchData.results;
    const hasMovies = movies.length > 0;
    const hasTV = tvShows.length > 0;
    const hasAnime = anime.length > 0;

    let selectedType: 'movie' | 'tv' | 'anime' | undefined = mediaType;
    let selectedTitle = '';
    let addResult: string | undefined;

    if (selectedType === 'movie' && hasMovies) {
      selectedTitle = movies[0].title;
      const addTool = this.tools.find((t) => t.name === 'add_movie');
      addResult = await addTool?.invoke({
        tmdbId: movies[0].tmdbId,
        status: status === 'favorite' ? 'watchlist' : status,
      });
    } else if (selectedType === 'tv' && hasTV) {
      selectedTitle = tvShows[0].title;
      const addTool = this.tools.find((t) => t.name === 'add_tv_show');
      addResult = await addTool?.invoke({
        tmdbId: tvShows[0].tmdbId,
        status: status === 'favorite' ? 'watchlist' : status,
      });
    } else if (selectedType === 'anime' && hasAnime) {
      selectedTitle = anime[0].title;
      const addTool = this.tools.find((t) => t.name === 'add_anime');
      addResult = await addTool?.invoke({
        anilistId: anime[0].anilistId,
        status: status === 'favorite' ? 'watchlist' : status,
      });
    } else {
      const lower = userMessage.toLowerCase();
      const preferEpisodic =
        /season|episode|s\d+e\d+|show|series|anime/.test(lower) ||
        (status === 'watching' && !mediaType);

      if (preferEpisodic && hasTV) {
        selectedType = 'tv';
        selectedTitle = tvShows[0].title;
        const addTool = this.tools.find((t) => t.name === 'add_tv_show');
        addResult = await addTool?.invoke({
          tmdbId: tvShows[0].tmdbId,
          status: status === 'favorite' ? 'watchlist' : status,
        });
      } else if (preferEpisodic && hasAnime) {
        selectedType = 'anime';
        selectedTitle = anime[0].title;
        const addTool = this.tools.find((t) => t.name === 'add_anime');
        addResult = await addTool?.invoke({
          anilistId: anime[0].anilistId,
          status: status === 'favorite' ? 'watchlist' : status,
        });
      } else if (hasMovies) {
        selectedType = 'movie';
        selectedTitle = movies[0].title;
        const addTool = this.tools.find((t) => t.name === 'add_movie');
        addResult = await addTool?.invoke({
          tmdbId: movies[0].tmdbId,
          status: status === 'favorite' ? 'watchlist' : status,
        });
      } else if (hasTV) {
        selectedType = 'tv';
        selectedTitle = tvShows[0].title;
        const addTool = this.tools.find((t) => t.name === 'add_tv_show');
        addResult = await addTool?.invoke({
          tmdbId: tvShows[0].tmdbId,
          status: status === 'favorite' ? 'watchlist' : status,
        });
      } else if (hasAnime) {
        selectedType = 'anime';
        selectedTitle = anime[0].title;
        const addTool = this.tools.find((t) => t.name === 'add_anime');
        addResult = await addTool?.invoke({
          anilistId: anime[0].anilistId,
          status: status === 'favorite' ? 'watchlist' : status,
        });
      }
    }

    if (!selectedTitle || !addResult) {
      if (!hasMovies && !hasTV && !hasAnime) {
        return `I couldn't find "${mediaTitle}" in any database. Could you check the spelling?`;
      }
      return `Sorry, I had trouble adding "${mediaTitle}". Please try again.`;
    }

    const addData = JSON.parse(addResult);

    if (status === 'favorite') {
      const mediaId = addData?.media?.id || (await this.findMediaIdByTitle(selectedTitle, selectedType));
      if (!mediaId) {
        return `I found **${selectedTitle}**, but couldn't mark it as favorite yet.`;
      }

      const markFavoriteTool = this.tools.find((t) => t.name === 'mark_favorite');
      const markResult = await markFavoriteTool?.invoke({ mediaId });
      const markData = markResult ? JSON.parse(markResult) : { success: false };

      if (!markData.success) {
        return 'I cannot perform this action right now. Please try again after some time.';
      }

      return `**${selectedTitle}** has been added to your favorites.`;
    }

    const statusMessages: Record<string, string> = {
      completed: `Got it. I marked **${selectedTitle}** as completed.`,
      watching: `Started tracking **${selectedTitle}** in your watching list.`,
      watchlist: `Added **${selectedTitle}** to your watchlist.`,
      dropped: `Moved **${selectedTitle}** to dropped.`,
      on_hold: `Moved **${selectedTitle}** to on hold.`,
    };

    if (addData.success) {
      const baseMessage = statusMessages[status] || `Added **${selectedTitle}** to your ${status} list.`;
      const progressMessage = await this.tryApplyInlineProgressUpdate(
        {
          mediaId: addData?.media?.id,
          mediaType: selectedType,
          title: selectedTitle,
        },
        userMessage,
        status
      );
      return progressMessage ? `${baseMessage}\n\n${progressMessage}` : baseMessage;
    }
    if (addData.error?.includes('already')) {
      const progressMessage = await this.tryApplyInlineProgressUpdate(
        {
          mediaId: await this.findMediaIdByTitle(selectedTitle, selectedType),
          mediaType: selectedType,
          title: selectedTitle,
        },
        userMessage,
        status
      );
      if (progressMessage) {
        return `**${selectedTitle}** is already in your list.\n\n${progressMessage}`;
      }
      return `**${selectedTitle}** is already in your list. Tell me if you want to move it to another status.`;
    }
    return addData.error || "Sorry, I couldn't add that. Please try again.";
  }

  private extractRequestedTitlesForWatchActivity(entities: any, userMessage: string): string[] {
    const fromQuoted = IntentAgent.extractMediaTitleVariations(userMessage)
      .map((title) => title.trim())
      .filter(Boolean);
    if (fromQuoted.length > 0) {
      return Array.from(new Set(fromQuoted));
    }

    const rawTitle = (entities?.mediaTitle || '').trim();
    const likelyMulti =
      /,\s*/.test(userMessage) ||
      /\band\b/i.test(userMessage) ||
      /\bplus\b/i.test(userMessage);

    if (!rawTitle) {
      return [];
    }

    if (!likelyMulti) {
      return [rawTitle];
    }

    const cleaned = rawTitle
      .replace(/\bto\s+my\s+(?:watchlist|completed(?:\s+list)?|watching(?:\s+list)?|favorites?)\b/gi, '')
      .replace(/\bmy\s+(?:watchlist|completed(?:\s+list)?|watching(?:\s+list)?|favorites?)\b/gi, '')
      .trim();

    const commaSplit = cleaned
      .split(',')
      .map((part: string) => part.trim())
      .filter(Boolean);

    if (commaSplit.length > 1) {
      const expanded = commaSplit.flatMap((part: string) =>
        part
          .split(/\s+\band\b\s+|\s+\bplus\b\s+/i)
          .map((p: string) => p.trim())
          .filter(Boolean)
      );
      return Array.from(new Set(expanded));
    }

    const andSplit = cleaned
      .split(/\s+\band\b\s+|\s+\bplus\b\s+/i)
      .map((part: string) => part.trim())
      .filter(Boolean);

    return andSplit.length > 1 ? Array.from(new Set(andSplit)) : [cleaned];
  }

  private async handleQuery(entities: any, userMessage: string): Promise<string> {
    try {
      const normalizedStatus = IntentAgent.normalizeStatus(entities.status || userMessage);
      const normalizedType = entities.mediaType || IntentAgent.parseMediaType(userMessage);

      const isFavoritesQuery = normalizedStatus === 'favorite';
      const toolName = isFavoritesQuery ? 'get_favorites' : 'get_user_media';
      const listTool = this.tools.find((t) => t.name === toolName);

      if (!listTool) {
        return 'I had trouble accessing your list. Let me try again...';
      }

      const result = await listTool.invoke({
        ...(isFavoritesQuery ? {} : { status: normalizedStatus }),
        mediaType: normalizedType,
      });

      let data: any;
      try {
        data = JSON.parse(result);
      } catch {
        return 'I could not parse your list right now. Please try again.';
      }

      if (!data.success) {
        return data.error || 'I had trouble getting your list. Could you try again?';
      }

      if (!data.media || data.count === 0) {
        const statusText = isFavoritesQuery ? 'favorite ' : normalizedStatus ? `${normalizedStatus} ` : '';
        const typeText = normalizedType ? `${normalizedType} ` : '';
        return `You don't have any ${typeText}items in your ${statusText}list yet.`;
      }

      const items = data.media
        .map(
          (m: any, i: number) =>
            `${i + 1}. **${m.title}** (${m.type})${m.currentProgress !== 'Not started' ? ` - ${m.currentProgress}` : ''}`
        )
        .join('\n');

      const statusText = isFavoritesQuery ? 'favorite ' : normalizedStatus ? `${normalizedStatus} ` : '';
      const typeText = normalizedType ? `${normalizedType} ` : '';
      return `Here's your ${statusText}${typeText}list:\n\n${items}\n\n**Total:** ${data.count} items`;
    } catch (error: any) {
      console.error('Query error:', error);
      return 'I had trouble reading your list. Please try again in a moment.';
    }
  }

  private async handleRecommendation(entities: any, context: any): Promise<string> {
    try {
      const getTool = this.tools.find((t) => t.name === 'get_user_media');
      let watchHistory = [];

      if (getTool) {
        try {
          const result = await getTool.invoke({ status: 'completed' });
          const data = JSON.parse(result);
          if (data.success && data.media) {
            watchHistory = data.media;
          }
        } catch {
          console.log('Could not get watch history for recommendations');
        }
      }

      let genre = entities.genre;
      if (!genre && context.conversationHistory.length > 0) {
        const recentMessages = context.conversationHistory
          .slice(-3)
          .map((m: any) => m.content)
          .join(' ')
          .toLowerCase();
        if (recentMessages.includes('sci-fi') || recentMessages.includes('science fiction')) genre = 'sci-fi';
        else if (recentMessages.includes('action')) genre = 'action';
        else if (recentMessages.includes('horror')) genre = 'horror';
        else if (recentMessages.includes('comedy')) genre = 'comedy';
        else if (recentMessages.includes('thriller')) genre = 'thriller';
        else if (recentMessages.includes('drama')) genre = 'drama';
      }

      const mediaType = entities.mediaType;

      const prompt = `${AGENT_SYSTEM_PROMPT}

${AgentContextBuilder.formatContextForPrompt(context)}

User's completed media:
${watchHistory.length > 0 ? watchHistory.map((m: any) => `- ${m.title} (${m.type})`).join('\n') : 'No completed items yet'}

Recent conversation context:
${context.conversationHistory.slice(-3).map((m: any) => `${m.role}: ${m.content}`).join('\n')}

The user is asking for recommendations${genre ? ` for ${genre}` : ''}${mediaType ? ` ${mediaType}s` : ''}.

Based on their watch history and conversation, recommend 3-5 specific titles with brief explanations.

Keep it natural, friendly, and engaging.

Recommendations:`;

      const response = await this.model.invoke(prompt);
      return response.content as string;
    } catch (error) {
      console.error('Recommendation error:', error);
      return "I'd love to recommend something. What genres do you enjoy?";
    }
  }

  private async handlePreference(entities: any, userMessage: string): Promise<string> {
    try {
      const updateTool = this.tools.find((t) => t.name === 'update_user_preferences');
      const preferences: any = {};

      if (entities.genre) {
        const lower = userMessage.toLowerCase();
        if (lower.includes('love') || lower.includes('like') || lower.includes('enjoy')) {
          preferences.preferredGenres = [entities.genre];
        } else if (lower.includes('hate') || lower.includes('dislike') || lower.includes("don't like")) {
          preferences.dislikedGenres = [entities.genre];
        }
      }

      if (entities.mediaType === 'movie') preferences.prefersMovies = true;
      if (entities.mediaType === 'tv') preferences.prefersSeries = true;
      if (entities.mediaType === 'anime') preferences.prefersAnime = true;

      const result = await updateTool?.invoke(preferences);
      const data = JSON.parse(result);
      if (data.success) {
        return 'Got it. I have noted your preferences for better recommendations.';
      }
      return 'I noted that.';
    } catch (error) {
      console.error('Preference error:', error);
      return 'I noted your preference.';
    }
  }

  private async handleUpdate(entities: any, userMessage: string, context: any): Promise<string> {
    try {
      const parsed = this.extractProgressFromMessage(userMessage);
      let season =
        typeof entities?.season === 'number'
          ? entities.season
          : typeof parsed.season === 'number'
          ? parsed.season
          : undefined;
      let episode =
        typeof entities?.episode === 'number'
          ? entities.episode
          : typeof parsed.episode === 'number'
          ? parsed.episode
          : undefined;

      let mediaTitle = entities?.mediaTitle || this.extractTitleForProgressUpdate(userMessage);
      let mediaType = entities?.mediaType || IntentAgent.parseMediaType(userMessage);

      if (!mediaTitle) {
        const fromHistory = this.extractRecentTitleFromContext(context);
        if (fromHistory) {
          mediaTitle = fromHistory.title;
          mediaType = mediaType || fromHistory.mediaType;
        }
      }

      if (!mediaTitle) {
        return 'Which show or anime would you like to update progress for?';
      }

      const target =
        (await UserMediaRepository.findUserMediaByTitle(this.userId, mediaTitle, mediaType)) ||
        (await UserMediaRepository.findUserMediaByTitle(this.userId, mediaTitle));

      if (!target) {
        const autoAddMessage = `I am watching ${mediaTitle}.${typeof season === 'number' || typeof episode === 'number'
          ? ` I am at${typeof season === 'number' ? ` season ${season}` : ''}${typeof episode === 'number' ? ` episode ${episode}` : ''}.`
          : ''}`;
        return await this.handleWatchActivity(
          {
            mediaTitle,
            mediaType,
            status: 'watching',
          },
          autoAddMessage
        );
      }

      if (target.media.mediaType === 'movie') {
        return `**${target.media.title}** is a movie, so there's no season/episode progress to update.`;
      }

      if (typeof episode !== 'number' && typeof season !== 'number') {
        return 'Tell me your current season/episode so I can update progress.';
      }

      if (typeof season !== 'number' && target.media.mediaType === 'tv' && typeof episode === 'number') {
        season = target.currentSeason || 1;
      }
      if (typeof episode !== 'number' && typeof season === 'number') {
        episode = target.currentEpisode || 1;
      }

      const updateTool = this.tools.find((t) => t.name === 'update_watch_progress');
      if (!updateTool) {
        return 'I had trouble accessing progress tools. Please try again.';
      }

      const updatePayload: any = {
        mediaId: target.mediaId,
        currentEpisode: episode,
      };
      if (typeof season === 'number') {
        updatePayload.currentSeason = season;
      }

      const updateResult = await updateTool.invoke(updatePayload);
      const updateData = JSON.parse(updateResult);
      if (!updateData.success) {
        return updateData.error || 'Failed to update progress. Please try again.';
      }

      if (typeof season === 'number') {
        return `Updated **${target.media.title}** to Season ${season}, Episode ${episode}.`;
      }
      return `Updated **${target.media.title}** to Episode ${episode}.`;
    } catch (error) {
      console.error('Update error:', error);
      return 'I had trouble updating that. Could you be more specific?';
    }
  }

  private async handleCasualChat(userMessage: string, context: any): Promise<string> {
    try {
      const prompt = `${AGENT_SYSTEM_PROMPT}

${AgentContextBuilder.formatContextForPrompt(context)}

User: ${userMessage}

Respond naturally and conversationally:`;

      const response = await this.model.invoke(prompt);
      return response.content as string;
    } catch (error) {
      console.error('Casual chat error:', error);
      return "I'm here to help you track your movies, shows, and anime. What would you like to do?";
    }
  }

  async handleFollowUp(userMessage: string): Promise<string> {
    try {
      const sessionContext = await SessionMemory.getContext(this.userId);
      const pendingAction = sessionContext?.pendingAction;

      if (!pendingAction) {
        return this.processMessage(userMessage);
      }

      const pendingIntent = pendingAction?.context?.intent?.intent;
      const pendingEntities = pendingAction?.context?.entities || {};
      const userReply = userMessage.toLowerCase().trim();
      const affirmative = /^(yes|yup|yeah|ok|okay|sure|add it|do it|please do|go ahead)\b/i.test(
        userReply
      );
      const negative = /^(no|nah|nope|cancel|don[']?t)\b/i.test(userReply);

      if (pendingIntent === UserIntent.UPDATE && affirmative && pendingEntities.mediaTitle) {
        await SessionMemory.clearPendingAction(this.userId);

        const progressSuffix =
          typeof pendingEntities.season === 'number' || typeof pendingEntities.episode === 'number'
            ? ` I am at${typeof pendingEntities.season === 'number' ? ` season ${pendingEntities.season}` : ''}${
                typeof pendingEntities.episode === 'number' ? ` episode ${pendingEntities.episode}` : ''
              }.`
            : '.';
        const syntheticMessage = `Add ${pendingEntities.mediaTitle} to my watching list.${progressSuffix}`;
        return this.processMessage(syntheticMessage);
      }

      if (pendingIntent === UserIntent.UPDATE && negative) {
        await SessionMemory.clearPendingAction(this.userId);
        const cancelReply = 'Okay, I did not add it. Tell me the title whenever you want to track it.';
        await SessionMemory.addMessage(this.userId, 'user', userMessage);
        await SessionMemory.addMessage(this.userId, 'assistant', cancelReply);
        return cancelReply;
      }

      await SessionMemory.clearPendingAction(this.userId);
      const enhancedMessage = `${userMessage} (Regarding previous question: ${pendingAction.question})`;
      return this.processMessage(enhancedMessage);
    } catch (error) {
      console.error('Follow-up error:', error);
      return this.processMessage(userMessage);
    }
  }

  async storeCompletionMemory(mediaTitle: string, genres: string[]): Promise<void> {
    try {
      await SemanticMemory.storeCompletion(this.userId, mediaTitle, 'temp-id', genres);
    } catch (error) {
      console.error('Error storing completion memory:', error);
    }
  }

  async getRecommendations(genre?: string): Promise<string> {
    try {
      const context = await AgentContextBuilder.buildContext(
        this.userId,
        genre ? `Recommend ${genre} movies` : 'Recommend something'
      );

      const prompt = `${AGENT_SYSTEM_PROMPT}

${AgentContextBuilder.formatContextForPrompt(context)}

Based on the user's watch history and preferences, recommend 3-5 ${genre || ''} movies/shows/anime they would enjoy.

For each recommendation:
- Explain why it matches their taste
- Mention similar things they've watched
- Be specific and personalized

Recommendations:`;

      const response = await this.model.invoke(prompt);
      return response.content as string;
    } catch (error) {
      console.error('Recommendation error:', error);
      return "I'd love to recommend something. Could you tell me what genres you enjoy?";
    }
  }

  private async findMediaIdByTitle(
    title: string,
    mediaType?: 'movie' | 'tv' | 'anime'
  ): Promise<string | undefined> {
    const getTool = this.tools.find((t) => t.name === 'get_user_media');
    if (!getTool) return undefined;

    try {
      const result = await getTool.invoke({ mediaType });
      const data = JSON.parse(result);
      const found = (data.media || []).find(
        (m: any) => (m.title || '').toLowerCase() === title.toLowerCase()
      );
      return found?.mediaId;
    } catch {
      return undefined;
    }
  }

  private async captureUserFacts(userMessage: string): Promise<void> {
    const facts = this.extractProfileFacts(userMessage);
    if (Object.keys(facts).length === 0) return;

    await SessionMemory.setProfileFacts(this.userId, facts);

    for (const [key, value] of Object.entries(facts)) {
      try {
        await SemanticMemory.storePreference(this.userId, `User fact: ${key} = ${value}`);
      } catch (error) {
        console.error('Failed storing semantic fact memory:', error);
      }
    }
  }

  private async answerFactQuestion(userMessage: string): Promise<string | null> {
    const lower = userMessage.toLowerCase();
    let requestedKey: string | null = null;

    const generic = lower.match(/what(?:'s| is)\s+my\s+([a-z\s]+)\??/i);
    if (generic?.[1]) {
      requestedKey = this.normalizeFactKey(generic[1]);
    } else if (lower.includes('how old am i') || lower.includes('what is my age') || lower.includes("what's my age")) {
      requestedKey = 'age';
    }

    if (!requestedKey) return null;

    const facts = await SessionMemory.getProfileFacts(this.userId);
    const value = facts[requestedKey];
    if (!value) {
      return `I don't have your ${requestedKey} yet. You can tell me and I will remember it.`;
    }

    if (requestedKey === 'name') return `Your name is ${value}.`;
    if (requestedKey === 'age') return `Your age is ${value}.`;
    return `Your ${requestedKey} is ${value}.`;
  }

  private extractProfileFacts(userMessage: string): Record<string, string> {
    const facts: Record<string, string> = {};
    const text = userMessage.trim();

    const nameMatch = text.match(/\bmy name is\s+([A-Za-z][A-Za-z\s'-]{0,50})/i);
    if (nameMatch?.[1]) {
      facts.name = nameMatch[1].trim();
    }

    const ageMatch = text.match(/\b(?:i am|i'm)\s+(\d{1,3})\s+years?\s+old\b/i);
    if (ageMatch?.[1]) {
      facts.age = ageMatch[1];
    }

    const genericMatch = text.match(/\bmy\s+([a-zA-Z\s]{2,30})\s+is\s+([a-zA-Z0-9\s,'-]{1,80})/i);
    if (genericMatch?.[1] && genericMatch?.[2]) {
      const key = this.normalizeFactKey(genericMatch[1]);
      if (!['name', 'age'].includes(key)) {
        facts[key] = genericMatch[2].trim();
      }
    }

    return facts;
  }

  private normalizeFactKey(key: string): string {
    return key.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').trim().replace(/\s+/g, '_');
  }

  private extractProgressFromMessage(
    userMessage: string
  ): { season?: number; episode?: number } {
    const lower = userMessage.toLowerCase();

    const compact = lower.match(/\bs(\d+)\s*e(\d+)\b/i);
    if (compact) {
      return { season: parseInt(compact[1], 10), episode: parseInt(compact[2], 10) };
    }

    const seasonEpisode = lower.match(/\bseason\s*(\d+)\s*(?:[,.\-]|\s)*(?:episode|ep)\s*(\d+)\b/i);
    if (seasonEpisode) {
      return { season: parseInt(seasonEpisode[1], 10), episode: parseInt(seasonEpisode[2], 10) };
    }

    const season = lower.match(/\bseason\s*(\d+)\b/i);
    const episode = lower.match(/\b(?:episode|ep)\s*(\d+)\b/i);
    const numberBeforeEpisodes = lower.match(/\b(\d+)\s+episodes?\b/i);

    return {
      season: season ? parseInt(season[1], 10) : undefined,
      episode: episode
        ? parseInt(episode[1], 10)
        : numberBeforeEpisodes
        ? parseInt(numberBeforeEpisodes[1], 10)
        : undefined,
    };
  }

  private extractTitleForProgressUpdate(userMessage: string): string | undefined {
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
        if (title.length > 1) return title;
      }
    }

    return undefined;
  }

  private extractRecentTitleFromContext(
    context: any
  ): { title: string; mediaType?: 'movie' | 'tv' | 'anime' } | null {
    if (Array.isArray(context?.recentMedia) && context.recentMedia.length === 1) {
      const item = context.recentMedia[0];
      if (item?.title) {
        return { title: item.title, mediaType: item.type };
      }
    }

    const history = Array.isArray(context?.conversationHistory) ? context.conversationHistory : [];
    for (let i = history.length - 1; i >= 0; i--) {
      const message = history[i]?.content || '';
      const trackingMatch = message.match(/Started tracking \*\*(.+?)\*\*/i);
      if (trackingMatch?.[1]) {
        return { title: trackingMatch[1].trim() };
      }
      const watchingMatch = message.match(/\b(?:i am|i'm)\s+watching\s+(.+?)(?:[.!?]|$)/i);
      if (watchingMatch?.[1]) {
        return { title: watchingMatch[1].trim() };
      }
    }

    return null;
  }

  private async tryApplyInlineProgressUpdate(
    media: { mediaId?: string; mediaType?: 'movie' | 'tv' | 'anime'; title: string },
    userMessage: string,
    status: string
  ): Promise<string | null> {
    if (status !== 'watching') return null;
    if (media.mediaType === 'movie') return null;

    const parsed = this.extractProgressFromMessage(userMessage);
    let season = parsed.season;
    let episode = parsed.episode;
    if (typeof season !== 'number' && typeof episode !== 'number') return null;

    let mediaId = media.mediaId;
    if (!mediaId) {
      mediaId = await this.findMediaIdByTitle(media.title, media.mediaType);
    }
    if (!mediaId) return null;

    if (typeof season !== 'number' && typeof episode === 'number' && media.mediaType === 'tv') {
      season = 1;
    }
    if (typeof episode !== 'number' && typeof season === 'number') {
      episode = 1;
    }
    if (typeof episode !== 'number') return null;

    const updateTool = this.tools.find((t) => t.name === 'update_watch_progress');
    if (!updateTool) return null;

    const payload: any = {
      mediaId,
      currentEpisode: episode,
    };
    if (typeof season === 'number') {
      payload.currentSeason = season;
    }

    const raw = await updateTool.invoke(payload);
    const data = JSON.parse(raw);
    if (!data.success) return null;

    if (typeof season === 'number') {
      return `Updated **${media.title}** to Season ${season}, Episode ${episode}.`;
    }
    return `Updated **${media.title}** to Episode ${episode}.`;
  }
}
