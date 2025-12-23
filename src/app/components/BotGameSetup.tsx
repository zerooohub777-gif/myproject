import { useState } from 'react';
import { useNavigate } from './Router';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useTheme } from './ThemeContext';

export function BotGameSetup() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const [selectedSymbol, setSelectedSymbol] = useState<'X' | 'O' | null>(null);

  const startGame = () => {
    if (selectedSymbol) {
      navigate(`/bot-game?symbol=${selectedSymbol}`);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${theme.background} p-4`}>
      <Card className={`w-full max-w-md ${theme.cardBg} border ${theme.cardBorder}`}>
        <CardHeader className="text-center">
          <CardTitle className={`text-3xl ${theme.textPrimary}`}>Игра с Ботом</CardTitle>
          <p className={`${theme.textSecondary} mt-2`}>
            Выберите свою фигуру
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setSelectedSymbol('X')}
              className={`aspect-square rounded-2xl border-4 flex flex-col items-center justify-center text-6xl transition-all duration-200 ${
                selectedSymbol === 'X'
                  ? `${theme.xBg} ${theme.xBorder} shadow-lg scale-105`
                  : `${theme.cardBg} border-gray-300 hover:border-gray-400 hover:scale-105`
              }`}
            >
              <span className={theme.xColor}>X</span>
              <span className={`text-sm mt-2 ${theme.textSecondary}`}>Крестик</span>
            </button>

            <button
              onClick={() => setSelectedSymbol('O')}
              className={`aspect-square rounded-2xl border-4 flex flex-col items-center justify-center text-6xl transition-all duration-200 ${
                selectedSymbol === 'O'
                  ? `${theme.oBg} ${theme.oBorder} shadow-lg scale-105`
                  : `${theme.cardBg} border-gray-300 hover:border-gray-400 hover:scale-105`
              }`}
            >
              <span className={theme.oColor}>O</span>
              <span className={`text-sm mt-2 ${theme.textSecondary}`}>Нолик</span>
            </button>
          </div>

          {selectedSymbol && (
            <div className={`text-center text-sm ${theme.textSecondary}`}>
              Вы выбрали: <span className={`font-bold text-lg ${theme.textPrimary}`}>{selectedSymbol}</span>
              <br />
              Бот будет играть за: <span className={`font-bold text-lg ${theme.textPrimary}`}>{selectedSymbol === 'X' ? 'O' : 'X'}</span>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              className={`flex-1 ${theme.buttonSecondary}`}
              onClick={() => navigate('/')}
            >
              Назад
            </Button>
            <Button
              className={`flex-1 ${theme.buttonPrimary}`}
              onClick={startGame}
              disabled={!selectedSymbol}
            >
              Начать игру
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}