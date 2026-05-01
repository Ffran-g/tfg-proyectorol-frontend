import { useEffect, useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { GameSystem, CharacterTemplate, TemplateField } from '@/types';

export function CharacterCreate() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [systems, setSystems] = useState<GameSystem[]>([]);
  const [selectedSystem, setSelectedSystem] = useState('');
  const [characterName, setCharacterName] = useState('');
  const [template, setTemplate] = useState<CharacterTemplate | null>(null);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [loadingTemplate, setLoadingTemplate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<{ success: boolean; data: GameSystem[] }>('/characters/template/systems').catch(() => {});
    // Cargamos sistemas desde los manuales disponibles
    api.get<{ success: boolean; data: { gameSystem: GameSystem }[] }>('/manuals').then((res) => {
      if (res.data.data) {
        const unique = new Map<string, GameSystem>();
        res.data.data.forEach((m) => {
          if (!unique.has(m.gameSystem.id ?? m.gameSystem.slug)) {
            unique.set(m.gameSystem.slug, m.gameSystem as GameSystem);
          }
        });
        setSystems(Array.from(unique.values()));
      }
    });
  }, []);

  async function handleGenerateTemplate() {
    if (!selectedSystem) return;
    setLoadingTemplate(true);
    setError('');
    try {
      const res = await api.get<{ success: boolean; data: CharacterTemplate }>(
        `/characters/template/${selectedSystem}`,
      );
      if (res.data.data) {
        setTemplate(res.data.data);
        setFieldValues({});
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg ?? t('common.error'));
    } finally {
      setLoadingTemplate(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedSystem || !characterName) return;
    setSaving(true);
    try {
      await api.post('/characters', {
        gameSystemId: selectedSystem,
        name: characterName,
        data: fieldValues,
      });
      navigate('/characters');
    } catch {
      setError(t('common.error'));
    } finally {
      setSaving(false);
    }
  }

  function renderField(field: TemplateField) {
    const value = fieldValues[field.key] ?? '';
    const onChange = (v: string) => setFieldValues((prev) => ({ ...prev, [field.key]: v }));

    if (field.type === 'select' && field.options) {
      return (
        <select
          key={field.key}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">—</option>
          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    }
    if (field.type === 'textarea') {
      return (
        <textarea
          key={field.key}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="flex w-full rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      );
    }
    return (
      <Input
        key={field.key}
        type={field.type === 'number' ? 'number' : 'text'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">{t('characters.create')}</h1>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-1">
            <label className="text-sm text-gray-400">{t('characters.name')}</label>
            <Input value={characterName} onChange={(e) => setCharacterName(e.target.value)} required />
          </div>

          <div className="space-y-1">
            <label className="text-sm text-gray-400">{t('characters.system')}</label>
            <select
              value={selectedSystem}
              onChange={(e) => { setSelectedSystem(e.target.value); setTemplate(null); }}
              className="flex h-10 w-full rounded-md border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">—</option>
              {systems.map((s) => (
                <option key={s.id ?? s.slug} value={s.id ?? s.slug}>{s.name}</option>
              ))}
            </select>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleGenerateTemplate}
            disabled={!selectedSystem || loadingTemplate}
          >
            {loadingTemplate ? t('characters.generatingTemplate') : t('characters.generateTemplate')}
          </Button>

          {error && <p className="text-sm text-red-400">{error}</p>}
        </CardContent>
      </Card>

      {template && (
        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ficha generada por IA</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {template.fields.map((field) => (
                <div key={field.key} className="space-y-1">
                  <label className="text-sm text-gray-400">
                    {field.label}
                    {field.required && <span className="ml-1 text-red-400">*</span>}
                  </label>
                  {renderField(field)}
                </div>
              ))}
              <Button type="submit" disabled={saving} className="w-full">
                {saving ? t('common.loading') : t('characters.saveCharacter')}
              </Button>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
