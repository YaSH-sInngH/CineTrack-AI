import { getIndex, getUserNamespace } from '../config/vectorDB';
import { prisma } from '../config/db';
import { EmbeddingService } from '../services/embedding.service';
import { VectorMetadata, VectorSearchResult } from '../types/vector.types';

export class SemanticMemory {
  /**
   * Store a memory with embedding
   */
  static async storeMemory(
    userId: string,
    text: string,
    metadata: Partial<VectorMetadata>
  ): Promise<string> {
    try {
      // Generate embedding
      const embedding = await EmbeddingService.generateEmbedding(text);

      // Generate unique ID
      const vectorId = `${userId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // Prepare metadata
      const fullMetadata: VectorMetadata = {
        userId,
        text,
        timestamp: new Date().toISOString(),
        type: metadata.type || 'summary',
        ...metadata,
      };

      // Store in Pinecone
      const index = getIndex();
      const namespace = getUserNamespace(userId);

      await index.namespace(namespace).upsert({
        records: [
          {
            id: vectorId,
            values: embedding,
            metadata: fullMetadata as any,
          },
        ]
      });

      // Store reference in PostgreSQL
      await prisma.semanticMemory.create({
        data: {
          userId,
          vectorId,
          memoryType: metadata.type || 'summary',
          referenceId: metadata.mediaId,
        },
      });

      console.log(`✅ Memory stored: ${vectorId}`);
      return vectorId;
    } catch (error) {
      console.error('Error storing memory:', error);
      throw error;
    }
  }

  /**
   * Search for relevant memories
   */
  static async searchMemories(
    userId: string,
    query: string,
    limit: number = 5
  ): Promise<VectorSearchResult[]> {
    try {
      // Generate query embedding
      const queryEmbedding = await EmbeddingService.generateEmbedding(query);

      // Search in Pinecone
      const index = getIndex();
      const namespace = getUserNamespace(userId);

      const results = await index.namespace(namespace).query({
        vector: queryEmbedding,
        topK: limit,
        includeMetadata: true,
      });

      // Format results
      return results.matches.map((match) => ({
        id: match.id,
        score: match.score || 0,
        metadata: match.metadata as unknown as VectorMetadata,
      }));
    } catch (error) {
      console.error('Error searching memories:', error);
      throw error;
    }
  }

  /**
   * Store taste profile based on watch history
   */
  static async updateTasteProfile(
    userId: string,
    completedMedia: Array<{ title: string; genres: string[] }>
  ): Promise<void> {
    try {
      // Create taste summary
      const genresSet = new Set<string>();
      const titles: string[] = [];

      completedMedia.forEach((media) => {
        titles.push(media.title);
        media.genres.forEach((genre) => genresSet.add(genre));
      });

      const tasteSummary = `User enjoys: ${Array.from(genresSet).join(', ')}. Has watched: ${titles.join(', ')}`;

      // Store as taste vector
      await this.storeMemory(userId, tasteSummary, {
        type: 'taste',
      });

      console.log(`✅ Taste profile updated for user ${userId}`);
    } catch (error) {
      console.error('Error updating taste profile:', error);
      throw error;
    }
  }

  /**
   * Store user preference explicitly stated
   */
  static async storePreference(
    userId: string,
    preferenceText: string
  ): Promise<string> {
    return this.storeMemory(userId, preferenceText, {
      type: 'preference',
    });
  }

  /**
   * Store completion memory
   */
  static async storeCompletion(
    userId: string,
    mediaTitle: string,
    mediaId: string,
    genres: string[]
  ): Promise<string> {
    const text = `Completed watching ${mediaTitle}. Genres: ${genres.join(', ')}`;
    
    return this.storeMemory(userId, text, {
      type: 'completion',
      mediaId,
      mediaTitle,
      genre: genres.join(', '),
    });
  }

  /**
   * Get all memories for a user (for debugging)
   */
  static async getAllMemories(userId: string): Promise<VectorSearchResult[]> {
    try {
      const index = getIndex();
      const namespace = getUserNamespace(userId);

      // Fetch all vectors (for testing - in production use search instead)
      const stats = await index.describeIndexStats();
      
      console.log(`User ${userId} has memories in namespace`);
      return [];
    } catch (error) {
      console.error('Error getting all memories:', error);
      throw error;
    }
  }

  /**
   * Delete a specific memory
   */
  static async deleteMemory(userId: string, vectorId: string): Promise<void> {
    try {
      const index = getIndex();
      const namespace = getUserNamespace(userId);

      // Delete from Pinecone
      await index.namespace(namespace).deleteOne({
        id: vectorId,
      });

      // Delete from PostgreSQL
      await prisma.semanticMemory.deleteMany({
        where: { userId, vectorId },
      });

      console.log(`✅ Memory deleted: ${vectorId}`);
    } catch (error) {
      console.error('Error deleting memory:', error);
      throw error;
    }
  }

  /**
   * Clear all memories for a user
   */
  static async clearAllMemories(userId: string): Promise<void> {
    try {
      const index = getIndex();
      const namespace = getUserNamespace(userId);

      // Delete namespace (deletes all vectors)
      await index.namespace(namespace).deleteAll();

      // Delete from PostgreSQL
      await prisma.semanticMemory.deleteMany({
        where: { userId },
      });

      console.log(`✅ All memories cleared for user ${userId}`);
    } catch (error) {
      console.error('Error clearing memories:', error);
      throw error;
    }
  }
}