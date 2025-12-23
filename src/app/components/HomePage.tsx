import { useNavigate } from './Router';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useTheme } from './ThemeContext';

export function HomePage() {
  const navigate = useNavigate();
  const { theme } = useTheme();

  return (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${theme.background} p-4`}>
      <Card className={`w-full max-w-md ${theme.cardBg} border ${theme.cardBorder}`}>
        <CardHeader className="text-center">
          <CardTitle className={`text-4xl ${theme.textPrimary}`}>Крестики-Нолики</CardTitle>
          <p className={`${theme.textSecondary} mt-2`}>
            Выберите режим игры
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            className={`w-full h-16 ${theme.buttonPrimary}`}
            onClick={() => navigate('/create-room')}
          >
            Создать Комнату
          </Button>
          <Button 
            className={`w-full h-16 ${theme.buttonSecondary}`}
            onClick={() => navigate('/bot-game-setup')}
          >
            Играть с Ботом
          </Button>
          <Button 
            className={`w-full h-16 ${theme.buttonSecondary}`}
            onClick={() => navigate('/history')}
          >
            История
          </Button>
          <Button 
            className={`w-full ${theme.buttonSecondary}`}
            onClick={() => navigate('/api-docs')}
          >
            📚 API Документация
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}