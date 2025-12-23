import { useState, useEffect } from 'react';
import { useNavigate } from './Router';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { useTheme } from './ThemeContext';

interface HistoryEntry {
  winner: string;
  timestamp: number;
  roomId: string;
}

export function History() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-6281aa6f/history`,
          {
            headers: {
              Authorization: `Bearer ${publicAnonKey}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch history');
        }

        const data = await response.json();
        setHistory(data.history);
      } catch (err) {
        console.error('Error fetching history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getWinnerText = (winner: string) => {
    if (winner === 'draw') {
      return '🤝 Ничья';
    }
    return winner === 'X' ? '❌ Выиграл Крестик (X)' : '⭕ Выиграл Нолик (O)';
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${theme.background} p-4`}>
      <div className="max-w-2xl mx-auto pt-8">
        <Card className={`${theme.cardBg} border ${theme.cardBorder}`}>
          <CardHeader>
            <CardTitle className={`text-3xl text-center ${theme.textPrimary}`}>История Игр</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className={`text-center py-8 ${theme.textSecondary}`}>
                Загрузка...
              </div>
            ) : history.length === 0 ? (
              <div className={`text-center py-8 ${theme.textSecondary}`}>
                История игр пуста
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((entry, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-4 rounded-lg border hover:shadow-md transition-shadow ${theme.cardBg} ${theme.cardBorder}`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`text-3xl ${
                          entry.winner === 'draw'
                            ? 'text-gray-500'
                            : entry.winner === 'X'
                            ? theme.xColor
                            : theme.oColor
                        }`}
                      >
                        {entry.winner === 'draw'
                          ? '🤝'
                          : entry.winner === 'X'
                          ? 'X'
                          : 'O'}
                      </div>
                      <div>
                        <div className={`font-semibold ${theme.textPrimary}`}>
                          {entry.winner === 'draw'
                            ? 'Ничья'
                            : `Победитель: ${entry.winner}`}
                        </div>
                        <div className={`text-sm ${theme.textSecondary}`}>
                          {formatDate(entry.timestamp)}
                        </div>
                        {entry.roomId === 'bot-game' && (
                          <div className="text-xs text-orange-600 mt-1">
                            🤖 Игра с ботом
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Button
              className={`w-full mt-6 ${theme.buttonSecondary}`}
              onClick={() => navigate('/')}
            >
              На главную
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}