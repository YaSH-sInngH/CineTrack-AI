export interface TVMazeSearchItem {
  score: number;
  show: TVMazeShow;
}

export interface TVMazeShow {
  id: number;
  name: string;
  premiered?: string | null;
  status?: string;
}

export interface TVMazeEpisode {
  id: number;
  name: string;
  season: number;
  number: number;
  airdate?: string | null;
}
