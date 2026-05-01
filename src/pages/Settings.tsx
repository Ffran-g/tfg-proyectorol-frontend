import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { AppSetting } from '@/types';

export function Settings() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get<{ success: boolean; data: AppSetting[] }>('/settings').then((res) => {
      if (res.data.data) {
        const map: Record<string, string> = {};
        res.data.data.forEach((s) => { map[s.key] = s.value; });
        setSettings(map);
      }
    });
  }, []);

  async function handleSave() {
    await api.put('/settings', {
      key: 'allow_user_uploads',
      value: settings['allow_user_uploads'] ?? 'false',
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">{t('settings.title')}</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('settings.allowUserUploads')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-400">{t('settings.allowUserUploadsDesc')}</p>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings['allow_user_uploads'] === 'true'}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, allow_user_uploads: e.target.checked ? 'true' : 'false' }))
              }
              className="h-4 w-4 accent-brand-500"
            />
            <span className="text-sm">{settings['allow_user_uploads'] === 'true' ? 'Activado' : 'Desactivado'}</span>
          </label>
          <Button onClick={handleSave}>{t('settings.save')}</Button>
          {saved && <p className="text-sm text-green-400">{t('settings.saved')}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
