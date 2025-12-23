import { useState } from 'react';
import { useTheme, ThemeType } from './ThemeContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export function ThemeSelector() {
  const { currentTheme, setTheme, themes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const themeKeys = Object.keys(themes) as ThemeType[];

  return (
    <div className="relative">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-50"
      >
        🎨 Тема
      </Button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          <Card className="fixed top-16 right-4 z-50 w-72">
            <CardHeader>
              <CardTitle className="text-lg">Выбор темы</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {themeKeys.map((themeKey) => (
                <button
                  key={themeKey}
                  onClick={() => {
                    setTheme(themeKey);
                    setIsOpen(false);
                  }}
                  className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                    currentTheme === themeKey
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{themes[themeKey].name}</span>
                    {currentTheme === themeKey && <span>✓</span>}
                  </div>
                  <div className={`mt-2 h-6 rounded bg-gradient-to-r ${themes[themeKey].background}`} />
                </button>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
