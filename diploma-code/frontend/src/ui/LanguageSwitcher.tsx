import { useTranslation } from 'react-i18next';
import { Button } from './primitives/Button';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const nextLang = i18n.language.startsWith('ru') ? 'en' : 'ru';
    i18n.changeLanguage(nextLang);
  };

  return (
    <Button variant="ghost" size="sm" onClick={toggleLanguage} aria-label="Toggle language">
      {i18n.language.startsWith('ru') ? 'RU' : 'EN'}
    </Button>
  );
}
