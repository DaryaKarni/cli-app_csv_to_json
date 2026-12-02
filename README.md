# CSV ↔ JSON Streaming CLI Converter

CLI-приложение на Node.js для потоковой конвертации больших CSV-файлов в JSON и обратно (JSON → CSV) с автоматическим определением разделителя и потоковой загрузкой результата на Google Drive.

## Функциональность

- **Потоковая обработка (Streaming):** использует собственные `Transform` streams (`csvToJsonStream`, `jsonToCsvStream`) и `stream.pipeline`, что позволяет конвертировать файлы размером 10+ GB с минимальным потреблением оперативной памяти.
- **Автоматическое определение разделителя:** при отсутствии флага `--separator` приложение потоково анализирует первую строку CSV и определяет разделитель автоматически (`,`, `;`, `\t`, `|`, пробел).
- **Интеграция с Google Drive:** после завершения конвертации результирующий файл потоково загружается в указанную папку на Google Drive через Google Drive API v3 (OAuth 2.0, Resumable Upload) с выводом ссылки в консоль.
- **Обратная конвертация JSON → CSV (Extra):** потоковый посимвольный парсер JSON-массива объектов в CSV с корректным экранированием кавычек, разделителей и переносов строк (RFC 4180).
- **Генератор тестовых данных:** потоковый скрипт `src/generateBigCsv.js` с обработкой backpressure (`drain`) для создания CSV-файлов размером 10+ GB на основе шаблона `data/mock.csv`.
- **Валидация и обработка ошибок:** проверка CLI-аргументов, расширений и прав доступа к файлам, валидация структуры данных и автоматическое удаление недописанного выходного файла при возникновении ошибки.

## Зависимости

Проект написан на нативных модулях Node.js (`node:fs`, `node:stream`, `node:path`, `node:string_decoder`) без использования сторонних CSV/JSON-парсеров. Из внешних пакетов применяются только:

- **`commander`** — парсинг и валидация флагов командной строки.
- **`dotenv`** — загрузка переменных окружения из `.env`.
- **`googleapis`** — клиент Google APIs для авторизации OAuth 2.0 и потоковой загрузки файлов на Google Drive.

## Структура проекта

```text
├── data/
│   └── mock.csv              # Исходный файл-шаблон для генерации большого CSV
├── src/
│   ├── cli.js                # Парсинг и валидация аргументов командной строки
│   ├── csvToJsonStream.js    # Transform Stream: CSV → JSON
│   ├── jsonToCsvStream.js    # Transform Stream: JSON → CSV
│   ├── detectSeparator.js    # Потоковое автоопределение разделителя CSV
│   ├── driveUploader.js      # Потоковая загрузка файла на Google Drive
│   └── generateBigCsv.js     # Потоковый генератор CSV-файла 10+ GB
├── csvToJson.js              # Точка входа для конвертации CSV → JSON
├── jsonToCsv.js              # Точка входа для конвертации JSON → CSV
├── .env.example              # Шаблон переменных окружения
└── package.json
```

## Установка и настройка

1. Клонируйте репозиторий и установите зависимости:

   ```bash
   git clone [https://github.com/DaryaKarni/cli-app_csv_to_json.git](https://github.com/DaryaKarni/cli-app_csv_to_json.git)
   cd cli-app_csv_to_json
   npm install
   ```

2. Создайте файл `.env` в корне проекта (по образцу `.env.example`) и заполните параметры доступа к Google Drive API:
   ```env
   GOOGLE_CLIENT_ID=your_client_id
   GOOGLE_CLIENT_SECRET=your_client_secret
   GOOGLE_REFRESH_TOKEN=your_refresh_token
   GOOGLE_DRIVE_FOLDER_ID=your_folder_id
   ```
   > **Как получить ключи:** создайте OAuth 2.0 Client ID в [Google Cloud Console](https://console.cloud.google.com/) (включив Google Drive API), обменяйте его на `refresh_token` через [Google OAuth 2.0 Playground](https://developers.google.com/oauthplayground/) (указав свои Client ID и Client Secret в настройках) и скопируйте ID целевой папки из адресной строки Google Диска.

## Запуск

### Конвертация CSV → JSON

```bash
# Напрямую через Node.js (с автоопределением разделителя)
node csvToJson.js --sourceFile "./data/mock.csv" --resultFile "./data/result.json"

# С явным указанием разделителя
node csvToJson.js --sourceFile "./data/mock.csv" --resultFile "./data/result.json" --separator ","
node csvToJson.js --sourceFile "./data/mock.csv" --resultFile "./data/result.json" --separator " "

# Через npm-скрипт
npm run csv-to-json -- --sourceFile "./data/mock.csv" --resultFile "./data/result.json"
```

### Обратная конвертация JSON → CSV (Extra)

```bash
# По умолчанию используется разделитель ","
node jsonToCsv.js --sourceFile "./data/result.json" --resultFile "./data/restored.csv"

# С указанием разделителя
node jsonToCsv.js --sourceFile "./data/result.json" --resultFile "./data/restored.csv" --separator ";"

# Через npm-скрипт
npm run json-to-csv -- --sourceFile "./data/result.json" --resultFile "./data/restored.csv"
```

### Генерация тестового файла 10+ GB

```bash
npm run generate
# или
node src/generateBigCsv.js
```

## Доступные CLI-аргументы

| Аргумент               | Обязательный | Описание                                                                                                                              |
| ---------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `--sourceFile <path>`  | Да           | Путь к исходному файлу (`.csv` для `csvToJson.js`, `.json` для `jsonToCsv.js`)                                                        |
| `--resultFile <path>`  | Да           | Путь для сохранения результата (`.json` для `csvToJson.js`, `.csv` для `jsonToCsv.js`)                                                |
| `--separator <string>` | Нет          | Разделитель колонок CSV. Если не задан, в `csvToJson.js` определяется автоматически, а в `jsonToCsv.js` по умолчанию используется `,` |
| `-V, --version`        | Нет          | Вывести текущую версию CLI-приложения                                                                                                 |
| `-h, --help`           | Нет          | Показать справку по доступным флагам и примерам использования                                                                         |
