[![Евгений Тимофеев | Руководитель IT-проектов и программ](assets/readme-banner.svg)](https://e-timofeev.github.io/)

> [!TIP]
> [![Профиль](https://img.shields.io/badge/Профиль-0e2440?style=for-the-badge)](https://e-timofeev.github.io/) [![15 кейсов](https://img.shields.io/badge/15_кейсов-1b5ec2?style=for-the-badge)](https://e-timofeev.github.io/portfolio/) [![Резюме и PDF](https://img.shields.io/badge/Резюме_и_PDF-334155?style=for-the-badge)](https://e-timofeev.github.io/cv/)
>
> [Краткое резюме](https://e-timofeev.github.io/cv.pdf) · [Резюме с портфолио](https://e-timofeev.github.io/cv-portfolio.pdf)

## Как обновляется сайт

**Repo-as-Backend.** Закрытый репозиторий служит единым источником подтвержденных фактов и двух версий PDF: краткого резюме (2 стр.) и полного комплекта с кейсами (4 стр.). При обновлении резюме GitHub Actions получает оба файла из одной ревизии. PyMuPDF автоматически нарезает страницы в PNG для просмотра на сайте.

~~~mermaid
flowchart LR
    A["Факты и ATS PDF"] --> B["Закрытая сборка"]
    B --> C["Шаблоны HTML"]
    B --> D["PDF в PNG"]
    C --> E["Проверки"]
    D --> E
    E --> F["e-Timofeev.github.io"]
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
> Исходники, рабочие данные и черновики остаются в двух закрытых репозиториях. В публичную ветку попадает только проверенный статический выпуск. Изменения вносятся в источники, поскольку при публикации сборщик заменяет содержимое сайта.

**Работа с AI.** Для каждой задачи агент получает контракт с входными материалами, границами изменений и критериями приемки. Автор подтверждает факты и допустимость публикации. Регрессионные тесты в Chromium запускаются автоматически перед выпуском.

![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-0e2440?style=for-the-badge)
![Bootstrap 5.3.6](https://img.shields.io/badge/Bootstrap_5.3.6-1b5ec2?style=for-the-badge)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-0e2440?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-334155?style=for-the-badge)
![Playwright](https://img.shields.io/badge/Playwright-334155?style=for-the-badge)
![PyMuPDF](https://img.shields.io/badge/PyMuPDF-334155?style=for-the-badge)

<details><summary><strong>Проверки перед публикацией</strong></summary>

- Сборщик открывает оба PDF, проверяет число страниц и записывает SHA-256.
- Проверки текста охватывают утвержденные фрагменты, ограничения NDA, типографику, известные форматы токенов и закрытых ключей.
- В закрытом контуре сборки детерминированные правила без вызова LLM проверяют стиль и типографику и сверяют отдельные факты с утвержденным текстом.
- Сборщик проверяет внутренние ссылки, якоря, типы ресурсов, содержимое SVG и целостность PNG.
- Playwright запускает headless Chromium на ширине 1440, 1366 и 390 пикселей. Сценарии охватывают верстку, поиск по кейсам, карточки, просмотр документов и копирование почты.
- Для профиля Chromium дополнительно проверяет сетку на 1920×1080, масштаб 125% и переход на мобильную ширину и обратно. Проверка измеряет межсловные пробелы и правый край каждой строки, кроме последней.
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
release.json        Дата, версия документов, число страниц и SHA-256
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

[forecast_ots](https://github.com/e-Timofeev/forecast_ots) — прототип на C# для прогноза OTS методом экспоненциального сглаживания (ETS).

## Контакты

[Сайт](https://e-timofeev.github.io/) · [Telegram](https://t.me/timofeev_e_a) · [LinkedIn](https://www.linkedin.com/in/e-timofeev/) · [Email](mailto:timofeev.e390@gmail.com)
