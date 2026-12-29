import Link from 'next/link';
import GlobalMenu from '@/components/GlobalMenu';

export default function NotFound() {
  return (
    <main className="kontener flex min-h-[80svh] flex-col items-start justify-center py-32">
      <GlobalMenu />
      <h1 className="naglowek-l">Tu nie ma już ścieżki</h1>
      <p className="mt-5 text-lg">Ta strona nie istnieje albo zmieniła adres. Działki są na mapie.</p>
      <Link href="/wyszukiwarka" className="guzik guzik-kora mt-8">Otwórz mapę działek</Link>
    </main>
  );
}
