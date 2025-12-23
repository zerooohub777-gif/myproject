import { useState, useEffect } from 'react';
import { useNavigate } from './Router';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { useTheme } from './ThemeContext';

type GameBoard = (string | null)[];

export function BotGame() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  
  // Get symbol from URL parameter
  const urlParams = new URLSearchParams(window.location.search);
  const symbolParam = urlParams.get('symbol') as 'X' | 'O' | null;
  
  const [playerSymbol] = useState<'X' | 'O'>(symbolParam || 'X');
  const [botSymbol] = useState<'X' | 'O'>(symbolParam === 'X' ? 'O' : 'X');
  const [board, setBoard] = useState<GameBoard>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(symbolParam === 'X');
  const [winner, setWinner] = useState<string | null>(null);

  const checkWinner = (currentBoard: GameBoard): string | null => {
    const winPatterns = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6] // diagonals
    ];

    for (const pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return currentBoard[a];
      }
    }

    // Check for draw
    if (currentBoard.every(cell => cell !== null)) {
      return 'draw';
    }

    return null;
  };

  const getEmptyCells = (currentBoard: GameBoard): number[] => {
    return currentBoard
      .map((cell, index) => cell === null ? index : -1)
      .filter(index => index !== -1);
  };

  const minimax = (currentBoard: GameBoard, depth: number, isMaximizing: boolean): number => {
    const result = checkWinner(currentBoard);
    
    if (result === botSymbol) return 10 - depth;
    if (result === playerSymbol) return depth - 10;
    if (result === 'draw') return 0;

    const emptyCells = getEmptyCells(currentBoard);

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (const cell of emptyCells) {
        currentBoard[cell] = botSymbol;
        const score = minimax(currentBoard, depth + 1, false);
        currentBoard[cell] = null;
        bestScore = Math.max(score, bestScore);
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (const cell of emptyCells) {
        currentBoard[cell] = playerSymbol;
        const score = minimax(currentBoard, depth + 1, true);
        currentBoard[cell] = null;
        bestScore = Math.min(score, bestScore);
      }
      return bestScore;
    }
  };

  const getBotMove = (currentBoard: GameBoard): number => {
    let bestScore = -Infinity;
    let bestMove = -1;

    const emptyCells = getEmptyCells(currentBoard);

    for (const cell of emptyCells) {
      currentBoard[cell] = botSymbol;
      const score = minimax(currentBoard, 0, false);
      currentBoard[cell] = null;

      if (score > bestScore) {
        bestScore = score;
        bestMove = cell;
      }
    }

    return bestMove;
  };

  const saveToHistory = async (gameWinner: string) => {
    try {
      const baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-6281aa6f`;
      const response = await fetch(`${baseUrl}/bot-history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          winner: gameWinner,
          timestamp: Date.now()
        })
      });

      if (!response.ok) {
        console.error('Failed to save bot game history:', await response.text());
      }
    } catch (error) {
      console.error('Error saving bot game history:', error);
    }
  };

  const makePlayerMove = (position: number) => {
    if (board[position] !== null || winner || !isPlayerTurn) {
      if (board[position] !== null) {
        toast.error('Эта клетка уже занята!');
      } else if (!isPlayerTurn) {
        toast.error('Ход бота!');
      }
      return;
    }

    const newBoard = [...board];
    newBoard[position] = playerSymbol;
    setBoard(newBoard);

    const gameWinner = checkWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
      if (gameWinner === 'draw') {
        toast.info('Ничья!');
      } else if (gameWinner === playerSymbol) {
        toast.success('Вы выиграли! 🎉');
      }
      saveToHistory(gameWinner);
      return;
    }

    setIsPlayerTurn(false);
  };

  useEffect(() => {
    if (!isPlayerTurn && !winner) {
      // Delay bot move for better UX
      const timer = setTimeout(() => {
        const botMove = getBotMove([...board]);
        if (botMove !== -1) {
          const newBoard = [...board];
          newBoard[botMove] = botSymbol;
          setBoard(newBoard);

          const gameWinner = checkWinner(newBoard);
          if (gameWinner) {
            setWinner(gameWinner);
            if (gameWinner === botSymbol) {
              toast.error('Бот выиграл!');
            }
            saveToHistory(gameWinner);
          } else {
            setIsPlayerTurn(true);
          }
        }
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, board, winner]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setWinner(null);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${theme.background} p-4`}>
      <Card className={`w-full max-w-lg ${theme.cardBg} border ${theme.cardBorder}`}>
        <CardHeader className="text-center">
          <CardTitle className={`text-3xl ${theme.textPrimary}`}>Игра с Ботом</CardTitle>
          <div className="mt-2 space-y-2">
            <div className={theme.textSecondary}>
              Вы играете за: <span className={`font-bold text-2xl ${playerSymbol === 'X' ? theme.xColor : theme.oColor}`}>{playerSymbol}</span>
            </div>
            <div className={`text-sm ${isPlayerTurn ? 'text-green-600' : 'text-orange-600'}`}>
              {winner ? '' : isPlayerTurn ? 'Ваш ход!' : 'Ход бота...'}
            </div>
            {winner && (
              <div className={`text-xl ${theme.textPrimary}`}>
                {winner === 'draw' 
                  ? '🤝 Ничья!' 
                  : winner === playerSymbol 
                    ? '🎉 Вы выиграли!' 
                    : '🤖 Бот выиграл!'}
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-3 gap-3 mx-auto max-w-xs">
            {board.map((cell, index) => (
              <button
                key={index}
                onClick={() => makePlayerMove(index)}
                disabled={!!winner || !isPlayerTurn || cell !== null}
                className={`aspect-square rounded-xl border-4 flex items-center justify-center text-5xl transition-all duration-200 ${
                  cell === 'X' 
                    ? `${theme.xBg} ${theme.xBorder} ${theme.xColor}` 
                    : cell === 'O'
                    ? `${theme.oBg} ${theme.oBorder} ${theme.oColor}`
                    : `${theme.cardBg} border-gray-300 hover:border-gray-400 hover:scale-105 active:scale-95`
                } ${
                  (!isPlayerTurn || !!winner || cell !== null) 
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
            <Button
              className={`flex-1 ${theme.buttonPrimary}`}
              onClick={resetGame}
            >
              Новая игра
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}