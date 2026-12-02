# Lista zakupów

Aplikacja list zakupów hostowana na GitHub Pages. Użytkownicy mogą tworzyć konta, prowadzić prywatne listy i zaznaczać kupione produkty.

## Konfiguracja Supabase

1. W projekcie Supabase otwórz **SQL Editor** i wykonaj zawartość pliku [supabase.sql](./supabase.sql). Skrypt tworzy tabelę list i polityki RLS ograniczające dostęp do danych właściciela.
2. W **Authentication → Providers → Email** włącz logowanie e-mail/hasło. Potwierdzanie adresu e-mail może pozostać włączone; wtedy nowe konto musi potwierdzić adres przed logowaniem.
3. Adres projektu i klucz publishable są używane przez stronę w pliku `index.html`. Klucz publishable jest przeznaczony do aplikacji przeglądarkowych; bezpieczeństwo danych zapewniają polityki RLS, nie ukrywaj go zamiast nich.

## Publikacja

Wypchnij zmiany na gałąź `main` lub `master`. Workflow **Deploy to GitHub Pages** opublikuje stronę. W repozytorium GitHub ustaw źródło publikacji Pages na **GitHub Actions**.
4. Db pass LirLir*
