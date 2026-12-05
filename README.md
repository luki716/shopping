# Lista zakupów

Aplikacja list zakupów napisana w SolidJS 2 i hostowana na GitHub Pages. Użytkownicy logują się przez Google, tworzą listy, współdzielą je z innymi kontami, widzą kto dodał każdą pozycję i zaznaczają kupione produkty.

## Struktura projektu

- `src/components/` — komponenty interfejsu
- `src/services/` — operacje na listach w Supabase
- `src/lib/` — klient Supabase i typy bazy danych
- `src/utils/` — formatowanie i obsługa błędów
- `src/styles.css` — style aplikacji

## Konfiguracja Supabase

1. W projekcie Supabase otwórz **SQL Editor**. Dla nowej bazy wykonaj zawartość pliku [supabase.sql](./supabase.sql). Dla istniejącej bazy uruchom zaktualizowaną migrację [supabase-migration-list-color.sql](./supabase-migration-list-color.sql), która konwertuje dotychczasowe kolory na format HEX i dodaje obsługę obu końców gradientu, następnie [supabase-migration-list-sharing.sql](./supabase-migration-list-sharing.sql), jeśli nie była jeszcze uruchomiona, oraz [supabase-migration-saved-contacts.sql](./supabase-migration-saved-contacts.sql), aby dodać prywatną książkę kontaktów. Polityki RLS pozwalają właścicielowi zarządzać listą i dostępem, a zaproszonym osobom edytować listę po jej zaakceptowaniu.
2. W Google Cloud utwórz OAuth Client ID typu **Web application**. Dodaj do **Authorized JavaScript origins** adres strony GitHub Pages (origin bez ścieżki) i `http://localhost:5500`. Dodaj do **Authorized redirect URIs** adres callbacku Supabase: `https://tlzjelfeftvstxtszfrv.supabase.co/auth/v1/callback`.
3. W Supabase otwórz **Authentication → Providers → Google**, włącz Google i wklej Client ID oraz Client Secret z Google Cloud.
4. W **Authentication → URL Configuration → Redirect URLs** dodaj adres GitHub Pages aplikacji oraz `http://localhost:5500/**`. Pozostaw produkcyjny **Site URL** bez zmian.
5. Adres projektu i klucz publishable są używane przez aplikację w `src/lib/supabase.ts`. Klucz publishable jest przeznaczony do aplikacji przeglądarkowych; bezpieczeństwo danych zapewniają polityki RLS, nie umieszczaj Client Secret w kodzie strony.

## Współdzielenie list

Właściciel listy wybiera ikonę udostępniania na jej kafelku i wpisuje adres e-mail konta Google drugiej osoby. Zaproszenie nie powoduje automatycznego wysłania wiadomości e-mail; druga osoba zobaczy je po zalogowaniu się w aplikacji na ten sam adres i może je zaakceptować albo odrzucić. Po akceptacji obie osoby mogą edytować listę. Właściciel może w dowolnym momencie cofnąć dostęp.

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

Wypchnij zmiany na gałąź `main`. Workflow **Deploy SolidJS to GitHub Pages** instaluje zależności, buduje aplikację i publikuje katalog `dist`. W repozytorium GitHub ustaw źródło publikacji Pages na **GitHub Actions**.
