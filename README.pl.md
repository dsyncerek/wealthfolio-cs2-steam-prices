# Ceny CS2 ze Steam w Wealthfolio

[![CI](https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/actions/workflows/ci.yml/badge.svg)](https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/dsyncerek/wealthfolio-cs2-steam-prices)](https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Wealthfolio 3.13+](https://img.shields.io/badge/Wealthfolio-3.13%2B-informational)

Aktualna wartość skrzynek, naklejek i skórek z Counter-Strike 2 w
[Wealthfolio](https://wealthfolio.app). Jednym kliknięciem dodatek pobiera dzisiejszą cenę każdego
przedmiotu z rynku Steam i zapisuje ją jako kurs ręczny, więc przedmioty liczą się do majątku,
wykresów i wyników jak każda inna pozycja.

🇬🇧 [English version](README.md)

## Co robi

- **Odświeżenie jednym kliknięciem** dzisiejszej ceny każdego przedmiotu.
- **Cena z rynku Steam**: mediana z 24 godzin albo najniższa oferta, gdy nic się nie sprzedało.
- **W walucie aktywa**: każda z 23 walut portfela Steam (USD, EUR, PLN, GBP, …).
- **Zapis jako kurs ręczny**, tak samo jak cena wpisana ręcznie.
- **Strona dodatku** z każdym przedmiotem, jego ostatnią ceną i datą tej ceny.
- Interfejs **po polsku i po angielsku**.

## Wymagania

- Wealthfolio **3.13** lub nowsze.
- Konto, którego nazwa zawiera **„Steam”** albo **„CS2”**, z przedmiotami (zob. niżej).

## Instalacja

1. Pobierz `wealthfolio-cs2-steam-prices-addon-<wersja>.zip` z
   [najnowszego wydania](https://github.com/dsyncerek/wealthfolio-cs2-steam-prices/releases/latest).
2. W Wealthfolio otwórz **Ustawienia → Dodatki** i zainstaluj plik zip.
3. Zatwierdź uprawnienia i dostęp do sieci `steamcommunity.com` (zob.
   [Uprawnienia i prywatność](#uprawnienia-i-prywatność)).

Aktualizacja: zainstaluj tak samo zip z nowszego wydania.

## Przygotowanie przedmiotów

1. Utwórz konto o nazwie np. `Steam` albo `Ekwipunek CS2` (nazwa musi zawierać „Steam” albo
   „CS2”, wielkość liter bez znaczenia).
2. Dodaj każdy przedmiot jako pozycję na tym koncie, np. stanem pozycji, z:
   - **nazwą** = dokładna nazwa na rynku (`market_hash_name`): końcówka linku do rynku Steam po
     `/730/`, odkodowana.

     | Link do rynku Steam kończy się na               | Nazwa aktywa                               |
     | ----------------------------------------------- | ------------------------------------------ |
     | `/730/Chroma%202%20Case`                        | `Chroma 2 Case`                            |
     | `/730/Sticker%20%7C%20Titan%20(Foil)%20%7C%20…` | `Sticker \| Titan (Foil) \| Katowice 2015` |
     | `/730/AK-47%20%7C%20Redline%20(Field-Tested)`   | `AK-47 \| Redline (Field-Tested)`          |

   - **walutą** = waluta portfela Steam: USD, EUR, GBP, PLN, CHF, RUB, BRL, JPY, NOK, SGD, KRW,
     TRY, CAD, AUD, NZD, CNY, INR, ZAR, HKD, AED, ILS, KZT, UYU;
   - **ręczną wyceną**, żeby Wealthfolio nie szukało ceny gdzie indziej.

Każda pozycja to jeden przedmiot; ten sam przedmiot na kilku kontach dostaje jedną cenę.

## Korzystanie

Nic nie dzieje się w tle. Otwórz **Ceny CS2** w pasku bocznym i kliknij **Odśwież dzisiejsze
ceny**. Dodatek przechodzi przez przedmioty po kolei (ok. minuty na 20 przedmiotów, zob.
[Ograniczenia](#ograniczenia)) i zapisuje dzisiejszą cenę każdego. Ponowne kliknięcie tego samego
dnia nadpisuje dzisiejszy kurs.

Strona pokazuje każdy przedmiot (kliknięcie otwiera pozycję w Wealthfolio) z ilością, ostatnią
ceną i datą tej ceny; daty inne niż dzisiejsza są wyszarzone. Błędy (np. nieobsługiwana waluta
albo literówka w nazwie) pojawiają się po odświeżeniu, a czas ostatniego odświeżenia jest pod
tabelą.

## Jak liczona jest cena

Dodatek odczytuje `priceoverview` ze Steam dla przedmiotu w walucie aktywa i bierze medianę ceny z
ostatnich 24 godzin, a gdy nie było sprzedaży — najniższą ofertę.

Cena jest taka jak na Steam, **przed** prowizją rynku 15% (5% Steam + 10% CS2). Sprzedający
dostaje ok. cena / 1,15.

## Uprawnienia i prywatność

| Uprawnienie                      | Do czego                                       |
| -------------------------------- | ---------------------------------------------- |
| Konta: odczyt                    | znalezienie kont z „Steam” albo „CS2” w nazwie |
| Portfel: pozycje                 | odczyt przedmiotów na tych kontach             |
| Kursy: odczyt i zapis            | pokazanie ostatniej ceny i zapis dzisiejszej   |
| Sieć: tylko `steamcommunity.com` | odczyt dzisiejszych cen z rynku Steam          |

Dodatek nigdzie nie wysyła danych o portfelu: każde zapytanie do Steam zawiera tylko nazwę
przedmiotu i walutę. Nie używa konta Steam ani ciasteczek.

## Język

Interfejs używa języka ustawionego w Wealthfolio. Dodatek ma tłumaczenie angielskie i polskie;
pozostałe języki wyświetlają się po angielsku. Wealthfolio nie ma jeszcze polskiego interfejsu,
więc na razie dodatek jest po angielsku i przełączy się na polski, gdy Wealthfolio go doda.

## Ograniczenia

- **Brak historii cen.** Dzienną historię (`pricehistory`) Steam udostępnia tylko zalogowanym, a
  Wealthfolio nie przekazuje ciasteczek z zapytań dodatków. Kurs mają tylko dni, w które klikniesz
  _Odśwież_; pomiędzy nimi Wealthfolio przyjmuje ostatni kurs.
- **Limit zapytań.** Steam pozwala na ok. 20 zapytań do rynku na minutę, więc dodatek czeka ok.
  3,5 s między przedmiotami i zwalnia, gdy Steam odpowiada „za dużo zapytań”.
- Ceny rzadko handlowanych przedmiotów potrafią skakać, a duży ekwipunek nie sprzedałby się po
  medianie.

## Rozwiązywanie problemów

| Komunikat                    | Co zrobić                                                               |
| ---------------------------- | ----------------------------------------------------------------------- |
| _Brak przedmiotów_           | Sprawdź, czy nazwa konta zawiera „Steam” albo „CS2” i czy jest aktywne. |
| _Steam nie podaje cen w XXX_ | Zmień walutę aktywa na walutę portfela Steam.                           |
| _Steam nie podał ceny_       | Porównaj nazwę aktywa z adresem przedmiotu na rynku Steam.              |
| _Steam: za dużo zapytań_     | Nic: dodatek czeka i ponawia. Jeśli to trwa, spróbuj później.           |

## Rozwój

Polecenia, struktura projektu, tłumaczenia i wydawanie nowych wersji są opisane w
[README po angielsku](README.md#development).

## Zastrzeżenie

Dodatek nie jest związany z Valve ani Steam. Ceny są pobierane na potrzeby śledzenia portfela. To
nie jest porada inwestycyjna.

## Licencja

[MIT](LICENSE)
