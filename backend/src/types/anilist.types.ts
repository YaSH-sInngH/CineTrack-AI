export interface AniListAnime {
  id: number;
  title: {
    romaji: string;
    english: string | null;
    native: string;
  };
  description: string | null;
  coverImage: {
    large: string;
    medium: string;
  };
  bannerImage: string | null;
  genres: string[];
  episodes: number | null;
  status: string;
  seasonYear: number | null;
  averageScore: number | null;
  format: string;
}

export interface AniListSearchResult {
  data: {
    Page: {
      media: AniListAnime[];
      pageInfo: {
        total: number;
        currentPage: number;
        lastPage: number;
        hasNextPage: boolean;
      };
    };
  };
}