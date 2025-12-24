import { WorldProvider, useWorld } from './context/WorldContext';
import { LaunchScreen } from './components/LaunchScreen';
import { SeedInputScreen } from './components/SeedInputScreen';
import { GeneratingScreen } from './components/GeneratingScreen';
import { MomentView } from './components/MomentView';
import { MapView } from './components/MapView';
import { CodexView } from './components/CodexView';
import { CharactersView } from './components/CharactersView';
import { SettingsScreen } from './components/SettingsScreen';
import './App.css';

function AppContent() {
  const { state } = useWorld();

  const renderScreen = () => {
    switch (state.currentScreen) {
      case 'launch':
        return <LaunchScreen />;
      case 'seed-input':
        return <SeedInputScreen />;
      case 'generating':
        return <GeneratingScreen />;
      case 'moment':
        return <MomentView />;
      case 'map':
        return <MapView />;
      case 'codex':
        return <CodexView />;
      case 'characters':
        return <CharactersView />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <LaunchScreen />;
    }
  };

  return (
    <div className="app">
      {renderScreen()}
    </div>
  );
}

function App() {
  return (
    <WorldProvider>
      <AppContent />
    </WorldProvider>
  );
}

export default App;
