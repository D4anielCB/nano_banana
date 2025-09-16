
import React, { useState } from 'react';
import LeftPanel from './components/LeftPanel';
import RightPanel from './components/RightPanel';
import ImageDetailModal from './components/ImageDetailModal';
import { AppState } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>({
    mode: 'create',
    createFunction: 'free',
    editFunction: 'add-remove',
    prompt: '',
    image1: null,
    image2: null,
    generatedImages: [],
    activeImage: null,
    isLoading: false,
    showTwoImageUpload: false,
    error: null,
    aspectRatio: '1:1',
    stickerStyle: 'Die-cut',
    logoStyle: 'Minimalista',
    logoColor: '',
    comicStyle: 'Americano',
  });

  return (
    <div className="container mx-auto font-sans min-h-screen flex flex-col lg:flex-row bg-gray-900">
      <LeftPanel appState={appState} setAppState={setAppState} />
      <RightPanel appState={appState} setAppState={setAppState} />
      {appState.activeImage && <ImageDetailModal appState={appState} setAppState={setAppState} />}
    </div>
  );
};

export default App;
