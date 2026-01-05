export interface ThumbnailGenerationResult {
  imageUrl: string;
  prompt: string;
  style: string;
}

export interface TitleGenerationResult {
  titles: string[];
  topic: string;
}

export enum GeneratorMode {
  THUMBNAIL = 'THUMBNAIL',
  TITLE = 'TITLE',
  FACE_SWAP = 'FACE_SWAP',
  EDITOR = 'EDITOR'
}

export interface User {
  name: string;
  email: string;
  credits: number;
  plan: 'free' | 'pro' | 'creator';
}

export interface TextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  fontWeight: string;
  shadow: boolean;
  shadowColor: string;
  outline: boolean;
  outlineColor: string;
  outlineWidth: number;
}

export const MOCK_USER: User = {
  name: "Alex Creator",
  email: "alex@example.com",
  credits: 5,
  plan: 'free'
};