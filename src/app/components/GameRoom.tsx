import { useState, useEffect } from 'react';
import { useNavigate } from './Router';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { toast } from 'sonner';
import { useTheme } from './ThemeContext';

interface Room {
  id: string;
  player1: string;
  player2: string | null;
  board: (string | null)[];
  currentTurn: string;
  winner: string | null;
  createdAt: number;
  player1Connected: boolean;
  player2Connected: boolean;
}

interface GameRoomProps {
  roomId: string;
  isPlayer1: boolean;
}

export function GameRoom({ roomId, isPlayer1 }: GameRoomProps) {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mySymbol, setMySymbol] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  const roomUrl = `${window.location.origin}/room/${roomId}?player=2`;

  const fetchRoom = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6281aa6f/rooms/${roomId}`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Room not found');
      }

      const data = await response.json();
      setRoom(data.room);
      
      // Determine player symbol
      if (isPlayer1) {
        setMySymbol(data.room.player1);
      } else {
        setMySymbol(data.room.player2);
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching room:', err);
      setError('Комната не найдена');
      setLoading(false);
    }
  };

  const joinRoom = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6281aa6f/rooms/${roomId}/join`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to join room');
      }

      const data = await response.json();
      setRoom(data.room);
      setMySymbol(data.room.player2);
      toast.success('Вы присоединились к игре!');
    } catch (err) {
      console.error('Error joining room:', err);
      toast.error('Ошибка при присоединении к комнате');
    }
  };

  useEffect(() => {
    fetchRoom();
    
    // Poll for updates every 1 second
    const interval = setInterval(fetchRoom, 1000);
    
    return () => clearInterval(interval);
  }, [roomId]);

  useEffect(() => {
    if (!isPlayer1 && room && !room.player2) {
      joinRoom();
    }
  }, [room, isPlayer1]);

  const makeMove = async (position: number) => {
    if (!room || !mySymbol) return;
    
    if (room.currentTurn !== mySymbol) {
      toast.error('Не ваш ход!');
      return;
    }

    if (room.board[position] !== null) {
      toast.error('Эта клетка уже занята!');
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6281aa6f/rooms/${roomId}/move`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ position, player: mySymbol }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to make move');
      }

      const data = await response.json();
      setRoom(data.room);

      // Check for winner
      if (data.room.winner) {
        if (data.room.winner === 'draw') {
          toast.info('Ничья!');
        } else if (data.room.winner === mySymbol) {
          toast.success('Вы выиграли! 🎉');
        } else {
          toast.error('Вы проиграли!');
        }
      }
    } catch (err) {
      console.error('Error making move:', err);
      toast.error('Ошибка при совершении хода');
    }
  };

  const copyRoomLink = async () => {
    try {
      await navigator.clipboard.writeText(roomUrl);
      setCopySuccess(true);
      toast.success('Ссылка скопирована!');
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      toast.error('Не удалось скопировать ссылку');
    }
  };

  // Save room result to backend API
  const saveResult = async () => {
    if (!room || !room.winner) {
      toast.error('Нет результата для сохранения');
      return;
    }

    try {
      // Prefer VITE_API_URL (set in .env or Render). Fallback to localhost for local dev.
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const url = baseUrl ? `${baseUrl.replace(/\/+$/, '')}/api/history` : `/api/history`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          winner: room.winner,
          roomId: room.id,
          player1: room.player1,
          player2: room.player2,
          timestamp: Date.now()
        })
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || 'Failed to save result');
      }

      toast.success('Результат сохранён');
    } catch (err) {
      console.error('Failed to save result:', err);
      toast.error('Не удалось сохранить результат');
    }
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${theme.background}`}>
        <div className={`text-xl ${theme.textPrimary}`}>Загрузка...</div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${theme.background} p-4`}>
        <Card className={`w-full max-w-md ${theme.cardBg} border ${theme.cardBorder}`}>
          <CardContent className="pt-6 text-center space-y-4">
            <div className="text-xl text-red-500">{error}</div>
            <Button className={theme.buttonPrimary} onClick={() => navigate('/')}>На главную</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isMyTurn = room.currentTurn === mySymbol;
  const waitingForPlayer2 = !room.player2;

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${theme.background} p-4`}>
      <Card className={`w-full max-w-lg ${theme.cardBg} border ${theme.cardBorder}`}>
        <CardHeader className="text-center">
          <CardTitle className={`text-3xl ${theme.textPrimary}`}>Комната: {roomId}</CardTitle>
          <div className="mt-2 space-y-2">
            <div className={theme.textSecondary}>
              Вы играете за: <span className={`font-bold text-2xl ${mySymbol === 'X' ? theme.xColor : theme.oColor}`}>{mySymbol}</span>
            </div>
            {waitingForPlayer2 && isPlayer1 && (
              <div className="space-y-2">
                <div className="text-sm text-orange-600">Ожидание второго игрока...</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={roomUrl}
                    readOnly
                    className={`flex-1 px-3 py-2 text-sm border rounded ${theme.cardBg} ${theme.textPrimary}`}
                  />
                  <Button className={theme.buttonPrimary} onClick={async () => await copyRoomLink()} size="sm">
                    {copySuccess ? '✓' : 'Копировать'}
                  </Button>
                </div>
              </div>
            )}
            {!waitingForPlayer2 && (
              <div className={`text-sm ${isMyTurn ? 'text-green-600' : 'text-orange-600'}`}>
                {isMyTurn ? 'Ваш ход!' : `Ход игрока ${room.currentTurn}`}
              </div>
            )}
            {room.winner && (
              <div className={`text-xl ${theme.textPrimary}`}>
                {room.winner === 'draw' 
                  ? '🤝 Ничья!' 
                  : room.winner === mySymbol 
                    ? '🎉 Вы выиграли!' 
                    : '😔 Вы проиграли!'}
              </div>
            )}
          
            {/* Save result button is shown when a winner exists */}
            {room.winner && (
              <div className="mt-2">
                <Button className={`mr-2 ${theme.buttonPrimary}`} onClick={saveResult} size="sm">Сохранить результат</Button>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-3 gap-3 mx-auto max-w-xs">
            {room.board.map((cell, index) => (
              <button
                key={index}
                onClick={() => makeMove(index)}
                disabled={!!room.winner || waitingForPlayer2 || !isMyTurn || cell !== null}
                className={`aspect-square rounded-xl border-4 flex items-center justify-center text-5xl transition-all duration-200 ${
                  cell === 'X' 
                    ? `${theme.xBg} ${theme.xBorder} ${theme.xColor}` 
                    : cell === 'O'
                    ? `${theme.oBg} ${theme.oBorder} ${theme.oColor}`
                    : `${theme.cardBg} border-gray-300 hover:border-gray-400 hover:scale-105 active:scale-95`
                } ${
                  (!isMyTurn || !!room.winner || waitingForPlayer2 || cell !== null) 
                    ? 'cursor-not-allowed opacity-60' 
                    : 'cursor-pointer'
                }`}
              >
                {cell}
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <Button
              className={`flex-1 ${theme.buttonSecondary}`}
              onClick={() => navigate('/')}
            >
              На главную
            </Button>
            {room.winner && (
              <Button
                className={`flex-1 ${theme.buttonPrimary}`}
                onClick={() => navigate('/create-room')}
              >
                Новая игра
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}