export interface VectorMetadata {
  userId: string;
  type: 'taste' | 'preference' | 'completion' | 'summary';
  text: string;
  mediaId?: string;
  mediaTitle?: string;
  genre?: string;
  timestamp: string;
}

export interface TasteVector {
  id: string;
  values: number[];
  metadata: VectorMetadata;
}

export interface VectorSearchResult {
  id: string;
  score: number;
  metadata: VectorMetadata;
} 