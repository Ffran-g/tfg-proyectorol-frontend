import { useEffect, useState, FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Manual } from '@/types';

export function Manuals() {
  const { t } = useTranslation();
  const isAdmin = useAuthStore((s) => s.isAdmin());

  const [manuals, setManuals] = useState<Manual[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);

  async function load() {
    const res = await api.get<{ success: boolean; data: Manual[] }>('/manuals');
    if (res.data.data) setManuals(res.data.data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleUpload(e: FormEvent) {
    e.preventDefault();
    if (!file || !title) return;
    setUploading(true);

    const form = new FormData();
    form.append('file', file);
    form.append('title', title);
    // D&D por defecto (único sistema en esta versión)
    form.append('gameSystemId', 'dnd5e');

    try {
      await api.post('/manuals', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      setTitle('');
      setFile(null);
      await load();
    } catch {
      alert(t('common.error'));
    } finally {
      setUploading(false);
    }
  }

  async function handleProcess(id: string) {
    setProcessing(id);
    try {
      await api.post(`/manuals/${id}/process`);
      await load();
    } finally {
      setProcessing(null);
    }
  }

  if (loading) return <p className="text-gray-400">{t('common.loading')}</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t('manuals.title')}</h1>

      {isAdmin && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('manuals.upload')}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpload} className="space-y-3">
              <Input
                placeholder={t('manuals.titleLabel')}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="text-sm text-gray-400"
                required
              />
              <Button type="submit" disabled={uploading}>
                {uploading ? t('common.loading') : t('manuals.upload')}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {manuals.length === 0 ? (
        <p className="text-gray-500">{t('manuals.empty')}</p>
      ) : (
        <div className="space-y-3">
          {manuals.map((m) => (
            <Card key={m.id}>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="font-medium">{m.title}</p>
                  <p className="text-sm text-gray-400">{m.filename}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${m.processedAt ? 'bg-green-900 text-green-300' : 'bg-yellow-900 text-yellow-300'}`}>
                    {m.processedAt ? t('manuals.processed') : t('manuals.pending')}
                  </span>
                  {isAdmin && !m.processedAt && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleProcess(m.id)}
                      disabled={processing === m.id}
                    >
                      {processing === m.id ? t('manuals.processing') : t('manuals.process')}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
