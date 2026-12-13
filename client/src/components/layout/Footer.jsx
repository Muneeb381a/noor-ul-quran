import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="footer">
      <div className="wrap row between">
        <span dir="ltr">© {new Date().getFullYear()} NoorulQuran</span>
        <span>{t('Free, with no ads')}</span>
      </div>
    </footer>
  );
}
