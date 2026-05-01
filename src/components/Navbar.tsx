import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/auth.store';
import { Button } from './ui/button';

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, logout, isAdmin } = useAuthStore();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function toggleLanguage() {
    const next = i18n.language.startsWith('es') ? 'en' : 'es';
    i18n.changeLanguage(next);
  }

  return (
    <nav className="border-b border-gray-800 bg-gray-900 px-6 py-3">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="text-lg font-bold text-brand-500">
            TFG Rol
          </Link>
          <Link to="/characters" className="text-sm text-gray-300 hover:text-white">
            {t('nav.characters')}
          </Link>
          <Link to="/manuals" className="text-sm text-gray-300 hover:text-white">
            {t('nav.manuals')}
          </Link>
          {isAdmin() && (
            <Link to="/settings" className="text-sm text-gray-300 hover:text-white">
              {t('nav.settings')}
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">{user?.name}</span>
          <Button variant="ghost" size="sm" onClick={toggleLanguage}>
            {i18n.language.startsWith('es') ? 'EN' : 'ES'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            {t('nav.logout')}
          </Button>
        </div>
      </div>
    </nav>
  );
}
