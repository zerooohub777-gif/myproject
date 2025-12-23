import { useState } from 'react';
import { useTheme, ThemeType } from './ThemeContext';
import { useNavigate } from './Router';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { toast } from 'sonner';

export function ApiDocs() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-6281aa6f`;

  const endpoints = [
    {
      method: 'GET',
      path: '/health',
      description: 'Проверка работоспособности сервера',
      example: `fetch('${baseUrl}/health')`,
      response: `{ "status": "ok" }`
    },
    {
      method: 'POST',
      path: '/rooms',
      description: 'Создать новую комнату',
      body: `{ "playerSymbol": "X" }`,
      example: `fetch('${baseUrl}/rooms', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ${publicAnonKey}'
  },
  body: JSON.stringify({ playerSymbol: 'X' })
})`,
      response: `{
  "roomId": "ABC123",
  "room": {
    "id": "ABC123",
    "player1": "X",
    "player2": null,
    "board": [null, null, null, null, null, null, null, null, null],
    "currentTurn": "X",
    "winner": null,
    "createdAt": 1234567890,
    "player1Connected": true,
    "player2Connected": false
  }
}`
    },
    {
      method: 'GET',
      path: '/rooms/:id',
      description: 'Получить состояние комнаты',
      example: `fetch('${baseUrl}/rooms/ABC123', {
  headers: {
    'Authorization': 'Bearer ${publicAnonKey}'
  }
})`,
      response: `{ "room": { ... } }`
    },
    {
      method: 'POST',
      path: '/rooms/:id/join',
      description: 'Присоединиться к комнате как второй игрок',
      example: `fetch('${baseUrl}/rooms/ABC123/join', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ${publicAnonKey}'
  }
})`,
      response: `{ "room": { ... } }`
    },
    {
      method: 'POST',
      path: '/rooms/:id/move',
      description: 'Сделать ход в игре',
      body: `{ "position": 0, "player": "X" }`,
      example: `fetch('${baseUrl}/rooms/ABC123/move', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ${publicAnonKey}'
  },
  body: JSON.stringify({ position: 0, player: 'X' })
})`,
      response: `{ "room": { ... } }`
    },
    {
      method: 'GET',
      path: '/history',
      description: 'Получить историю всех завершенных игр',
      example: `fetch('${baseUrl}/history', {
  headers: {
    'Authorization': 'Bearer ${publicAnonKey}'
  }
})`,
      response: `{
  "history": [
    {
      "winner": "X",
      "timestamp": 1234567890,
      "roomId": "ABC123"
    }
  ]
}`
    },
    {
      method: 'POST',
      path: '/bot-history',
      description: 'Сохранить результат игры с ботом в историю',
      body: `{ "winner": "X", "timestamp": 1234567890 }`,
      example: `fetch('${baseUrl}/bot-history', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ${publicAnonKey}'
  },
  body: JSON.stringify({ winner: 'X', timestamp: Date.now() })
})`,
      response: `{
  "success": true,
  "entry": {
    "winner": "X",
    "timestamp": 1234567890,
    "roomId": "bot-game"
  }
}`
    }
  ];

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Скопировано!');
    } catch (err) {
      console.error('Failed to copy:', err);
      toast.error('Не удалось скопировать');
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${theme.background} p-4`}>
      <div className="max-w-4xl mx-auto pt-8 space-y-6">
        <Card className={`${theme.cardBg} border ${theme.cardBorder}`}>
          <CardHeader>
            <CardTitle className={`text-3xl text-center ${theme.textPrimary}`}>API Документация</CardTitle>
            <div className={`text-center text-sm ${theme.textSecondary} mt-2`}>
              <div>Base URL: <code className="bg-gray-100 px-2 py-1 rounded">{baseUrl}</code></div>
              <div className="mt-1">Authorization: <code className="bg-gray-100 px-2 py-1 rounded">Bearer {publicAnonKey.substring(0, 20)}...</code></div>
            </div>
          </CardHeader>
        </Card>

        {endpoints.map((endpoint, index) => (
          <Card key={index} className={`${theme.cardBg} border ${theme.cardBorder}`}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded text-white text-sm font-bold ${
                  endpoint.method === 'GET' ? 'bg-blue-500' : 'bg-green-500'
                }`}>
                  {endpoint.method}
                </span>
                <code className="text-lg">{endpoint.path}</code>
              </div>
              <p className="text-sm text-muted-foreground mt-2">{endpoint.description}</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {endpoint.body && (
                <div>
                  <div className="text-sm font-semibold mb-1">Request Body:</div>
                  <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
                    {endpoint.body}
                  </pre>
                </div>
              )}
              
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="text-sm font-semibold">Example:</div>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={async () => await copyToClipboard(endpoint.example)}
                  >
                    Copy
                  </Button>
                </div>
                <pre className="bg-gray-900 text-green-400 p-3 rounded text-xs overflow-x-auto">
                  {endpoint.example}
                </pre>
              </div>

              <div>
                <div className="text-sm font-semibold mb-1">Response:</div>
                <pre className="bg-gray-100 p-3 rounded text-xs overflow-x-auto">
                  {endpoint.response}
                </pre>
              </div>
            </CardContent>
          </Card>
        ))}

        <Card className={`${theme.cardBg} border ${theme.cardBorder}`}>
          <CardContent className="pt-6">
            <h3 className={`font-semibold mb-2 ${theme.textPrimary}`}>Примечания:</h3>
            <ul className={`list-disc list-inside space-y-1 text-sm ${theme.textSecondary}`}>
              <li>Все эндпоинты требуют CORS заголовки</li>
              <li>Position в /move принимает значения от 0 до 8 (позиции на доске 3x3)</li>
              <li>playerSymbol может быть только 'X' или 'O'</li>
              <li>История автоматически сохраняется при завершении игры</li>
            </ul>
          </CardContent>
        </Card>

        <Button
          className={`w-full ${theme.buttonSecondary}`}
          onClick={() => navigate('/')}
        >
          На главную
        </Button>
      </div>
    </div>
  );
}