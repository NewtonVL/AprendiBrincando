import React, { useState, useEffect } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import Dashboard from './components/Dashboard';
import AlphabetGame from './components/AlphabetGame';
import NumberGame from './components/NumberGame';
import ShadowGame from './components/ShadowGame';
import MemoryGame from './components/MemoryGame';
import SoundQuiz from './components/SoundQuiz';
import StoryMaker from './components/StoryMaker';
import SpeakingGame from './components/SpeakingGame';
import OddOneOutGame from './components/OddOneOutGame';
import PianoGame from './components/PianoGame';
import StreakTracker from './components/StreakTracker';
import BalloonGame from './components/BalloonGame';
import BodyGame from './components/BodyGame';
import ShapeKitchen from './components/ShapeKitchen';
import HabitatGame from './components/HabitatGame';
import EmotionGame from './components/EmotionGame';
import TracingGame from './components/TracingGame';
import { AppView } from './types';

const App: React.FC = () => {
  const [userName, setUserName] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.WELCOME);

  useEffect(() => {
    const savedName = localStorage.getItem('dinoLearn_name');
    if (savedName) {
      setUserName(savedName);
      setCurrentView(AppView.DASHBOARD);
    }
  }, []);

  const handleStart = (name: string) => {
    localStorage.setItem('dinoLearn_name', name);
    setUserName(name);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleLogout = () => {
    localStorage.removeItem('dinoLearn_name');
    setUserName(null);
    setCurrentView(AppView.WELCOME);
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.WELCOME:
        return <WelcomeScreen onStart={handleStart} />;
      case AppView.DASHBOARD:
        return userName ? (
          <Dashboard 
            userName={userName} 
            onChangeView={setCurrentView} 
            onLogout={handleLogout}
          />
        ) : null;
      case AppView.ALPHABET:
        return <AlphabetGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.NUMBERS:
        return <NumberGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.SHADOW_GAME:
        return <ShadowGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.MEMORY_GAME:
        return <MemoryGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.SOUND_QUIZ:
        return <SoundQuiz onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.STORY_MAKER:
        return <StoryMaker onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.SPEAKING_GAME:
        return <SpeakingGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.ODD_ONE_OUT:
        return <OddOneOutGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.PIANO:
        return <PianoGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.STREAK_TRACKER:
        return <StreakTracker onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.BALLOON_GAME:
        return <BalloonGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.BODY_GAME:
        return <BodyGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.SHAPE_KITCHEN:
        return <ShapeKitchen onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.HABITAT_GAME:
        return <HabitatGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.EMOTION_GAME:
        return <EmotionGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      case AppView.TRACING_GAME:
        return <TracingGame onBack={() => setCurrentView(AppView.DASHBOARD)} />;
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className="font-sans text-gray-800 antialiased selection:bg-yellow-200">
      {renderView()}
    </div>
  );
};

export default App;