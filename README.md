# Lista zakupów

Aplikacja list zakupów napisana w SolidJS 2 i hostowana na GitHub Pages. Użytkownicy logują się przez Google, tworzą prywatne listy i zaznaczają kupione produkty.

## Struktura projektu

- `src/components/` — komponenty interfejsu
- `src/services/` — operacje na listach w Supabase
- `src/lib/` — klient Supabase i typy bazy danych
- `src/utils/` — formatowanie i obsługa błędów
- `src/styles.css` — style aplikacji

## Konfiguracja Supabase

1. W projekcie Supabase otwórz **SQL Editor** i wykonaj zawartość pliku [supabase.sql](./supabase.sql). Skrypt tworzy tabelę list i polityki RLS ograniczające dostęp do danych właściciela.
2. W Google Cloud utwórz OAuth Client ID typu **Web application**. Dodaj do **Authorized JavaScript origins** adres strony GitHub Pages (origin bez ścieżki) i `http://localhost:5500`. Dodaj do **Authorized redirect URIs** adres callbacku Supabase: `https://tlzjelfeftvstxtszfrv.supabase.co/auth/v1/callback`.
3. W Supabase otwórz **Authentication → Providers → Google**, włącz Google i wklej Client ID oraz Client Secret z Google Cloud.
4. W **Authentication → URL Configuration → Redirect URLs** dodaj adres GitHub Pages aplikacji oraz `http://localhost:5500/**`. Pozostaw produkcyjny **Site URL** bez zmian.
5. Adres projektu i klucz publishable są używane przez stronę w pliku `index.html`. Klucz publishable jest przeznaczony do aplikacji przeglądarkowych; bezpieczeństwo danych zapewniają polityki RLS, nie umieszczaj Client Secret w kodzie strony.

## Uruchomienie lokalne

Wymagany jest Node.js 22.12 lub nowszy. W katalogu projektu uruchom:

```powershell
npm ci
npm run dev
```

Jeśli wcześniej uruchomiłeś `python -m http.server 5500`, zatrzymaj go przez `Ctrl+C` przed startem Vite — oba serwery używają portu 5500.

Otwórz `http://localhost:5500`. Zatrzymaj serwer skrótem `Ctrl+C`. Produkcyjny build sprawdzisz przez `npm run build`, a lokalny podgląd builda uruchomisz poleceniem `npm run preview`.

Lokalna strona łączy się z tą samą konfiguracją Supabase co wersja opublikowana, więc logowanie wymaga skonfigurowania adresu localhost zgodnie z sekcją powyżej, a zmiany list zapisują się w tej samej bazie.

## Publikacja

Wypchnij zmiany na gałąź `main` lub `master`. Workflow **Deploy to GitHub Pages** instaluje zależności, buduje aplikację i publikuje katalog `dist`. W repozytorium GitHub ustaw źródło publikacji Pages na **GitHub Actions**.
