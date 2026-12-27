export interface UserProfile {
  name: string;
  bio: string;
  readingGoalPerYear?: number;
}

export interface ReadingStatus {
  completed: boolean;
  inProgress: boolean;
  favorite: boolean;
}

export interface Favorite {
  bookId: string;
  addedAt: string;
}

export interface Note {
  id: string;
  bookId: string;
  content: string;
  updatedAt: string;
}