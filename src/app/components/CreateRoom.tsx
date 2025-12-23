import { useState } from 'react';
import { useNavigate } from './Router';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { useTheme } from './ThemeContext';

export function CreateRoom() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [selectedSymbol, setSelectedSymbol] = useState<'X' | 'O' | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateRoom = async () => {
    if (!selectedSymbol) {
      setError('Пожалуйста, выберите X или O');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-6281aa6f/rooms`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ playerSymbol: selectedSymbol }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create room');
      }

      const data = await response.json();
      console.log('Room created:', data);
      
      // Navigate to the game room
      navigate(`/room/${data.roomId}?player=1`);
    } catch (err) {
      console.error('Error creating room:', err);
      setError(err instanceof Error ? err.message : 'Ошибка создания комнаты');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${theme.background} p-4`}>
      <Card className={`w-full max-w-md ${theme.cardBg} border ${theme.cardBorder}`}>
        <CardHeader className="text-center">
          <CardTitle className={`text-3xl ${theme.textPrimary}`}>Создать Комнату</CardTitle>
          <p className={`${theme.textSecondary} mt-2`}>Выберите свой символ</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => setSelectedSymbol('X')}
              className={`w-32 h-32 rounded-xl border-4 transition-all duration-200 ${
                selectedSymbol === 'X'
                  ? `${theme.xBorder} ${theme.xBg} scale-105`
                  : 'border-gray-300 hover:border-gray-400 hover:scale-105'
              }`}
            >
              <div className={`text-6xl ${theme.xColor}`}>X</div>
            </button>
            <button
              onClick={() => setSelectedSymbol('O')}
              className={`w-32 h-32 rounded-xl border-4 transition-all duration-200 ${
                selectedSymbol === 'O'
                  ? `${theme.oBorder} ${theme.oBg} scale-105`
                  : 'border-gray-300 hover:border-gray-400 hover:scale-105'
              }`}
            >
              <div className={`text-6xl ${theme.oColor}`}>O</div>
            </button>
          </div>

          {error && (
            <div className="text-red-500 text-center text-sm">{error}</div>
          )}

          <div className="space-y-3">
            <Button
              className={`w-full h-12 ${theme.buttonPrimary}`}
              onClick={handleCreateRoom}
              disabled={!selectedSymbol || loading}
            >
              {loading ? 'Создание...' : 'Создать Комнату'}
            </Button>
            <Button
              className={`w-full ${theme.buttonSecondary}`}
              onClick={() => navigate('/')}
            >
              Назад
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}