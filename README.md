<p align="center">
  <a href="https://e-timofeev.github.io/">
    <img src="assets/readme-banner.svg" alt="Евгений Тимофеев - Профиль, 15 кейсов и резюме" width="100%">
  </a>
</p>

<p align="center">
  <a href="https://e-timofeev.github.io/"><img src="https://img.shields.io/badge/Site-Profile-0b57d0?style=flat-square" alt="Профиль"></a>
  <a href="https://e-timofeev.github.io/portfolio/"><img src="https://img.shields.io/badge/Portfolio-15%20cases-198754?style=flat-square" alt="15 кейсов"></a>
  <a href="https://e-timofeev.github.io/cv/"><img src="https://img.shields.io/badge/CV-PDF%202%2F4%20p.-6f42c1?style=flat-square" alt="Резюме и PDF"></a>
  <a href="https://getbootstrap.com/"><img src="https://img.shields.io/badge/Bootstrap-5.3.6-7952b3?style=flat-square&logo=bootstrap&logoColor=white" alt="Bootstrap 5.3.6"></a>
  <a href="https://www.python.org/"><img src="https://img.shields.io/badge/Python-3.12-3776ab?style=flat-square&logo=python&logoColor=white" alt="Python 3.12"></a>
  <a href="https://playwright.dev/python/"><img src="https://img.shields.io/badge/QA-Playwright-2ead33?style=flat-square&logo=playwright&logoColor=white" alt="Playwright"></a>
  <a href="https://pymupdf.readthedocs.io/"><img src="https://img.shields.io/badge/PDF-PyMuPDF-d9534f?style=flat-square" alt="PyMuPDF"></a>
  <a href="https://github.com/features/actions"><img src="https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-2088ff?style=flat-square&logo=githubactions&logoColor=white" alt="GitHub Actions"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-495057?style=flat-square" alt="MIT (каркас)"></a>
</p>

<p align="center">
  <a href="#архитектура-сборки">Архитектура</a> ·
  <a href="#контроль-качества-и-языковой-qa">Проверки и QA</a> ·
  <a href="#структура-выпуска">Структура</a> ·
  <a href="#открытые-проекты">Открытые проекты</a> ·
  <a href="#благодарности">Благодарности</a> ·
  <a href="#лицензия">Лицензия</a> ·
  <a href="#контакты">Контакты</a>
</p>

> [!TIP]
> Быстрый вход: [Профиль](https://e-timofeev.github.io/) · [15 кейсов](https://e-timofeev.github.io/portfolio/) · [Просмотр резюме](https://e-timofeev.github.io/cv/) · [Короткое PDF (2 стр.)](https://e-timofeev.github.io/cv.pdf) · [Полное PDF (4 стр.)](https://e-timofeev.github.io/cv-portfolio.pdf)

Персональный сайт, 15 управленческих кейсов и резюме Евгения Тимофеева (**Lead / Head** в Project, Program, TPM, Delivery и PMO). Этот репозиторий служит только публичной витриной: исходные тексты, факты, PDF и CI/CD-пайплайн живут в двух закрытых репозиториях, сюда попадает проверенный статический снимок.

## Архитектура сборки

Подход **Repo-as-Backend**: база знаний, правила и две редакции PDF хранятся в закрытом карьерном репозитории, шаблоны, генератор, языковой QA и Playwright-проверки находятся в закрытом `website-source`. После прохождения всех проверок GitHub Actions публикует готовый выпуск сюда через `rsync --delete`.

| Шаг | Среда | Что происходит |
| --- | --- | --- |
| **1. Источники** | Закрытый карьерный репо | Факты, правила и две редакции PDF (2 и 4 стр.) |
| **2. Сборка** | Закрытый `website-source` | Тексты, шаблоны Bootstrap 5.3.6, генератор, манифест |
| **3. Language QA** | CI/CD (до и после сборки) | Типографика, конфиденциальные данные, `humanizer-ru`, `aiw-ru`, сверка цифр |
| **4. Проверка файлов** | PyMuPDF + integrity | Нарезка PDF в PNG, число страниц, SHA-256, ссылки, SVG |
| **5. Браузерный QA** | Playwright (Chromium) | Адаптивная верстка, поиск, модалки, якоря, просмотр CV |
| **6. Публикация** | `e-Timofeev.github.io` | Чистый статический снимок на GitHub Pages (`rsync --delete`) |

> [!IMPORTANT]
> Этот репозиторий содержит готовый статический выпуск. Его можно открыть через любой локальный HTTP-сервер, например командой `python -m http.server 8000` из корня. Генератор, редактируемые исходники, рабочие материалы и отчеты проверок находятся в закрытых репозиториях.

## Контроль качества и языковой QA

Перед каждой публикацией релиз проходит два прогона проверок (до сборки на исходниках и после сборки на готовом HTML):

- **Слой 1 (типографика и чистота):** единые правила оформления, отсутствие скрытых символов (`\u200b`, `\u00a0` и мягких переносов `\u00ad` в исходниках), проверка стоп-слов, конфиденциальных фрагментов, секретов и актуальности поискового индекса.
- **Слой 2 (очистка AI-артефактов и стиля):** детерминированные правила и подходы из [humanizer-ru](https://github.com/Vladimir-Human/humanizer-ru) (поиск следов вставки и цитат) и [avoid-ai-writing-russian](https://github.com/ormeilu/avoid-ai-writing-russian) (`aiw-ru`, проверка канцелярита и шаблонных оборотов без штрафов за технические термины).
- **Слой 3 (фактология и редактура):** проверка границ формулировок и автоматическая сверка потерь чисел и оговорок при правках. Критичные ошибки останавливают сборку, стилистические предупреждения сохраняются в приватный отчет и разбираются вручную.
- **Браузерная и файловая приемка:** PyMuPDF режет PDF в PNG с проверкой числа страниц и SHA-256, а Playwright проверяет адаптивную верстку, поиск по кейсам, открытие модалок, восстановление ленты и скачивание резюме.

## Структура выпуска

| Путь | Назначение |
| --- | --- |
| `index.html` | Профессиональный профиль, направления, карьерный трек, модалки компаний и заказчиков |
| `portfolio/index.html` | 15 управленческих и продуктовых кейсов с поиском и фильтрацией |
| `cv/index.html` | Просмотрщик PDF-версий с постраничным предпросмотром |
| `cv.pdf` / `cv-portfolio.pdf` | Короткое резюме (2 стр.) и полное резюме с портфолио (4 стр.) |
| `assets/` | Стили, скрипты, логотипы и баннер README |
| `release.json` | Манифест опубликованного снимка и контрольные хеши |
| `SECURITY.md` | Порядок сообщения о проблемах безопасности |

## Открытые проекты

- [e-Timofeev/forecast_ots](https://github.com/e-Timofeev/forecast_ots) - архив R&D-прототипа на C# / .NET для прогноза рекламного охвата (OTS) по данным датчиков наружной рекламы (кейс 12 портфолио).

## Благодарности

В приватном контуре контроля качества текста используются открытые правила и подходы под лицензией MIT:

- [Vladimir-Human/humanizer-ru](https://github.com/Vladimir-Human/humanizer-ru) - чистка технических артефактов вставки и подходы к сверке фактов.
- [ormeilu/avoid-ai-writing-russian](https://github.com/ormeilu/avoid-ai-writing-russian) - правила поиска шаблонных оборотов и стилистический анализатор `aiw-ru`.

## Лицензия

- HTML/CSS/JS-каркас распространяется по лицензии [MIT](LICENSE).
- Личные тексты, кейсы, резюме, изображения и элементы брендинга защищены автором (см. [LICENSE](LICENSE)).

## Контакты

- Сайт: [e-timofeev.github.io](https://e-timofeev.github.io/)
- Telegram: [@timofeev_e_a](https://t.me/timofeev_e_a)
- LinkedIn: [linkedin.com/in/e-timofeev](https://www.linkedin.com/in/e-timofeev/)
- Email: [timofeev.e390@gmail.com](mailto:timofeev.e390@gmail.com)
