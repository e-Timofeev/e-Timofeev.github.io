[![Евгений Тимофеев | Руководитель IT-проектов и программ](assets/readme-banner.svg)](https://e-timofeev.github.io/)

> [!TIP]
> [![Профиль](https://img.shields.io/badge/Профиль-0e2440?style=for-the-badge)](https://e-timofeev.github.io/) [![15 кейсов](https://img.shields.io/badge/15_кейсов-1b5ec2?style=for-the-badge)](https://e-timofeev.github.io/portfolio/) [![Резюме и PDF](https://img.shields.io/badge/Резюме_и_PDF-334155?style=for-the-badge)](https://e-timofeev.github.io/cv/)
>
> [Краткое резюме](https://e-timofeev.github.io/cv.pdf) · [Резюме с портфолио](https://e-timofeev.github.io/cv-portfolio.pdf)

Профессиональный сайт Евгения Тимофеева для знакомства с опытом Lead / Head в управлении IT-программами, поставкой и проектным офисом. Профиль показывает зоны ответственности, карьерный трек и контекст работы с компаниями. В портфолио есть 15 кейсов с поиском и фильтром по ролям. В разделе резюме доступны постраничный просмотр с масштабированием и оригиналы PDF на 2 и 4 страницы.

## Архитектура и сборка

GitHub Pages отдает статические HTML, CSS, JavaScript и файлы документов. Bootstrap отвечает за сетку и компоненты интерфейса. Поиск по кейсам и просмотр резюме работают в браузере.

Фактология и принятые PDF хранятся в закрытом карьерном репозитории. Закрытый репозиторий сайта хранит редакции страниц, шаблоны, генератор и тесты. При сборке GitHub Actions берет оба PDF из одной ревизии, Python формирует статический пакет, а PyMuPDF преобразует страницы полного резюме в PNG для просмотра.

В закрытом контуре команду `python build.py <каталог PDF>` запускают с двумя принятыми документами. Она записывает выпуск в `dist/`. Команда `python qa.py` проверяет собранный пакет в Chromium.

~~~mermaid
flowchart LR
    A["Карьерный репозиторий: факты и два PDF"] --> B["Репозиторий сайта: тексты, генератор и QA"]
    B --> C["Профиль, кейсы и просмотр CV"]
    B --> D["PDF в PNG"]
    C --> E["Проверки"]
    D --> E
    E --> F["Статический выпуск"]
    F --> G["GitHub Pages"]
    classDef source fill:#0e2440,stroke:#779bc6,color:#ffffff
    classDef build fill:#1b5ec2,stroke:#94c2ff,color:#ffffff
    classDef release fill:#e0f2fe,stroke:#3983bf,color:#0e2440
    classDef live fill:#d1fae5,stroke:#059669,color:#064e3b
    class A source
    class B,C,D,E build
    class F release
    class G live
~~~

> [!IMPORTANT]
> Этот репозиторий содержит готовый статический выпуск. Его можно открыть через любой локальный HTTP-сервер, например командой `python -m http.server 8000` из корня. Генератор, редактируемые источники, рабочие материалы и отчеты проверок доступны в закрытом контуре.

## Автоматизация и контроль качества

GitHub Actions запускает сборку из основной ветки и принимает сигнал об обновлении PDF. В закрытом репозитории есть отдельный сценарий проверки кандидата без публикации. Автор подтверждает содержание и допустимость раскрытия материалов перед выпуском.

![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-0e2440?style=for-the-badge)
![Bootstrap 5.3.6](https://img.shields.io/badge/Bootstrap_5.3.6-1b5ec2?style=for-the-badge)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-0e2440?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-334155?style=for-the-badge)
![Playwright](https://img.shields.io/badge/Playwright-334155?style=for-the-badge)
![PyMuPDF](https://img.shields.io/badge/PyMuPDF-334155?style=for-the-badge)

<details><summary><strong>Проверки перед публикацией</strong></summary>

- Сборщик проверяет точное число страниц PDF (2 и 4) и записывает SHA-256.
- Проверки текста охватывают утвержденные фрагменты, ограничения NDA, типографику, известные форматы токенов и закрытых ключей.
- Локальные правила проверяют исходный текст и текст трех собранных страниц. Ошибки объективных правил останавливают сборку. Редакторские предупреждения разбирает автор.
- Сборщик проверяет внутренние ссылки, якоря, типы ресурсов, содержимое SVG и целостность PNG.
- Playwright в Chromium проверяет 31 диалог, поиск и фильтры, переходы к каждому кейсу, просмотр и скачивание PDF, копирование почты.
- Для профиля браузерная матрица включает десктопные, планшетные и мобильные окна, масштаб 125% и переход между ширинами. Проверка измеряет отступы, видимость групп, прокрутку и типографику.
- Ошибка останавливает публикацию. Если файлы совпадают с текущей версией, новый коммит не создается.

</details>

<details><summary><strong>Файлы выпуска</strong></summary>

~~~text
index.html          Профиль и контакты
portfolio/          Каталог из 15 кейсов с поиском
cv/                 Просмотр резюме и страницы PNG
cv.pdf              Краткое резюме
cv-portfolio.pdf    Резюме с портфолио
assets/             Баннер README, стили, Vanilla JS, шрифты и изображения
release.json        Дата сборки, ревизия сайта, версия PDF, страницы и SHA-256
robots.txt          Правила для поисковых роботов
.nojekyll           Публикация без обработки Jekyll
.gitignore          Исключения для локальных файлов
README.md           Описание проекта
SECURITY.md         Порядок сообщения об ошибках
LICENSE             Условия использования кода
~~~

</details>

<details><summary><strong>Лицензия и права на материалы</strong></summary>

[MIT](LICENSE) распространяется на авторский каркас HTML, CSS и JavaScript. Все права на персональные тексты, кейсы, резюме, изображения и фирменное оформление сохраняются за правообладателями. Сторонние библиотеки, шрифты и товарные знаки подчиняются условиям их владельцев.

</details>

## Открытые проекты

**forecast_ots** — исследовательский прототип на C# для прогноза рекламного охвата (OTS) методом экспоненциального сглаживания (ETS). [Репозиторий проекта](https://github.com/e-Timofeev/forecast_ots)

## Контакты

[Сайт](https://e-timofeev.github.io/) · [Telegram](https://t.me/timofeev_e_a) · [LinkedIn](https://www.linkedin.com/in/e-timofeev/) · [Email](mailto:timofeev.e390@gmail.com)
