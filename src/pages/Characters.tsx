import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import type { Character } from '@/types';

export function Characters() {
  const { t } = useTranslation();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await api.get<{ success: boolean; data: Character[] }>('/characters');
    if (res.data.data) setCharacters(res.data.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(id: string, name: string) {
    if (!confirm(t('characters.deleteConfirm', { name }))) return;
    await api.delete(`/characters/${id}`);
    setCharacters((prev) => prev.filter((c) => c.id !== id));
  }

  if (loading) return <p className="text-gray-400">{t('common.loading')}</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('characters.title')}</h1>
        <Link to="/characters/new" className={buttonVariants()}>
          {t('characters.create')}
        </Link>
      </div>

      {characters.length === 0 ? (
        <p className="text-gray-500">{t('characters.empty')}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {characters.map((c) => (
            <Card key={c.id}>
              <CardHeader>
                <CardTitle>{c.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-400">{c.gameSystem.name}</p>
                <div className="flex gap-2">
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(c.id, c.name)}>
                    {t('characters.delete')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
