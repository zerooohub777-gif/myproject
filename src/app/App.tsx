import { Router, Route, useRouter } from './components/Router';
import { HomePage } from './components/HomePage';
import { CreateRoom } from './components/CreateRoom';
import { GameRoom } from './components/GameRoom';
import { BotGame } from './components/BotGame';
import { BotGameSetup } from './components/BotGameSetup';
import { History } from './components/History';
import { ApiDocs } from './components/ApiDocs';
import { ThemeProvider } from './components/ThemeContext';
import { ThemeSelector } from './components/ThemeSelector';
import { Toaster } from './components/ui/sonner';

function AppContent() {
  const { currentPath, getParam } = useRouter();

  // Extract room ID from path
  const roomMatch = currentPath.match(/^\/room\/([^/?]+)/);
  const roomId = roomMatch ? roomMatch[1] : null;
  const isPlayer1 = getParam('player') === '1';

  return (
    <>
      <Route path="/">
        <HomePage />
      </Route>

      <Route path="/create-room">
        <CreateRoom />
      </Route>

      <Route path="/room/:id">
        {roomId && <GameRoom roomId={roomId} isPlayer1={isPlayer1} />}
      </Route>

      <Route path="/bot-game">
        <BotGame />
      </Route>

      <Route path="/bot-game-setup">
        <BotGameSetup />
      </Route>

      <Route path="/history">
        <History />
      </Route>

      <Route path="/api-docs">
        <ApiDocs />
      </Route>

      <Toaster position="top-center" />
    </>
  );
}

export default function App() {
  return (
    <Router>
      <ThemeProvider>
        <AppContent />
        <ThemeSelector />
      </ThemeProvider>
    </Router>
  );
}