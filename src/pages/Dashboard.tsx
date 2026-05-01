import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Character } from '@/types';

export function Dashboard() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const [characters, setCharacters] = useState<Character[]>([]);

  useEffect(() => {
    api.get<{ success: boolean; data: Character[] }>('/characters').then((res) => {
      if (res.data.data) setCharacters(res.data.data);
    });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">
        {t('dashboard.welcome', { name: user?.name })}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-gray-400">{t('dashboard.totalCharacters')}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-brand-500">{characters.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{t('dashboard.myCharacters')}</h2>
        <Button asChild size="sm">
          <Link to="/characters/new">{t('dashboard.createCharacter')}</Link>
        </Button>
      </div>

      {characters.length === 0 ? (
        <p className="text-gray-500">{t('characters.empty')}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {characters.slice(0, 6).map((c) => (
            <Card key={c.id} className="hover:border-brand-600 transition-colors">
              <CardHeader>
                <CardTitle className="text-base">{c.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-400">{c.gameSystem.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
