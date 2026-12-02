# Lista zakupów

Aplikacja list zakupów hostowana na GitHub Pages. Użytkownicy logują się przez Google, tworzą prywatne listy i zaznaczają kupione produkty.

## Konfiguracja Supabase

1. W projekcie Supabase otwórz **SQL Editor** i wykonaj zawartość pliku [supabase.sql](./supabase.sql). Skrypt tworzy tabelę list i polityki RLS ograniczające dostęp do danych właściciela.
2. W Google Cloud utwórz OAuth Client ID typu **Web application**. Dodaj do **Authorized JavaScript origins** adres strony GitHub Pages (origin bez ścieżki) i `http://localhost:5500`. Dodaj do **Authorized redirect URIs** adres callbacku Supabase: `https://tlzjelfeftvstxtszfrv.supabase.co/auth/v1/callback`.
3. W Supabase otwórz **Authentication → Providers → Google**, włącz Google i wklej Client ID oraz Client Secret z Google Cloud.
4. W **Authentication → URL Configuration → Redirect URLs** dodaj adres GitHub Pages aplikacji oraz `http://localhost:5500/**`. Pozostaw produkcyjny **Site URL** bez zmian.
5. Adres projektu i klucz publishable są używane przez stronę w pliku `index.html`. Klucz publishable jest przeznaczony do aplikacji przeglądarkowych; bezpieczeństwo danych zapewniają polityki RLS, nie umieszczaj Client Secret w kodzie strony.

## Publikacja

Wypchnij zmiany na gałąź `main` lub `master`. Workflow **Deploy to GitHub Pages** opublikuje stronę. W repozytorium GitHub ustaw źródło publikacji Pages na **GitHub Actions**.
4. Db pass LirLir*
