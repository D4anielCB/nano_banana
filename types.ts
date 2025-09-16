
import React from 'react';

export type Mode = 'create' | 'edit';
export type CreateFunction = 'free' | 'sticker' | 'text' | 'comic';
export type EditFunction = 'add-remove' | 'retouch' | 'style' | 'compose';
export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

export type StickerStyle = 'Die-cut' | 'Circular' | 'Quadrado' | 'Personagem';
export type LogoStyle = 'Minimalista' | 'Moderno' | 'Vintage' | 'Geométrico';
export type ComicStyle = 'Americano' | 'Mangá' | 'Cartoon' | 'Noir';

export interface ImageFile {
  base64: string;
  mimeType: string;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
}

export interface AppState {
  mode: Mode;
  createFunction: CreateFunction;
  editFunction: EditFunction;
  prompt: string;
  image1: ImageFile | null;
  image2: ImageFile | null;
  generatedImages: GeneratedImage[];
  activeImage: GeneratedImage | null;
  isLoading: boolean;
  showTwoImageUpload: boolean;
  error: string | null;
  aspectRatio: AspectRatio;
  stickerStyle: StickerStyle;
  logoStyle: LogoStyle;
  logoColor: string;
  comicStyle: ComicStyle;
}

export type SetAppState = React.Dispatch<React.SetStateAction<AppState>>;