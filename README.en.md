# 🌷 Çalışma Bahçem (My Study Garden)

[Türkçe](README.md)

A study tracker where every finished session grows a flower. Runs on Windows and Android, no account needed. The interface is in Turkish.

![A flower growing while the timer runs](ekranlar/pomodoro.gif)

https://github.com/user-attachments/assets/7f59596c-144e-4bc7-92dd-097a6a727bf7

[Slides (PDF, Turkish)](tanitim/Calisma-Bahcem-sunum.pdf)

![Today page](ekranlar/bugun.png)

| Learning path | Garden | Phone |
|---|---|---|
| ![Learning](ekranlar/ogrenme.png) | ![Garden](ekranlar/bahcem.png) | ![Phone](ekranlar/telefon.png) |

## Features

- **Pomodoro garden:** each session adds a flower to the day's bouquet; 50 species bloom by season.
- **Your own study areas** with a name, colour and weekly goal, plus step-by-step learning paths.
- **To-dos, habits and a weekly schedule** with reminders.
- **English vocabulary:** notebooks, Turkish-English dictionary, spaced repetition, PDF export.
- **Budget and travel goals,** and an interactive globe with live weather.
- **Always-on-top mini timer** on desktop and tablets, three Android home screen widgets.
- Any section can be switched off; it then disappears from the menu, reminders and summaries.

## Install

Get the files from **Releases**.

- **Windows (64-bit):** `Calisma-Bahcem-Kurulum-1.0.0.exe`. The shortcut is called **Bahçem**. The file is not code-signed, so Windows may warn you: choose **More info > Run anyway**.
- **Android 8 or newer:** `Calisma-Bahcem.apk` (beta in this release)

## Run from source

Requires [Node.js](https://nodejs.org/) 22 or newer.

```powershell
npm install
npm start
```

Tests: `npm test`. Windows installer: `npm run kurulum` (output in `dist`). Android build (JDK 17, Android SDK 36, Gradle; set `JAVA_HOME`, `ANDROID_HOME`, `GRADLE_HOME`): `npm run apk`

## How it is built

- Plain JavaScript, HTML and CSS, no UI framework. All artwork is SVG generated in code.
- One shared core and one set of screens: Electron on desktop, WebView with Java on Android.
- Data stays on the device. Optional sync uses the user's own Firebase project and merges record by record, so edits made on two devices are both kept.
- Automated tests cover the timer, reminders, data migration, sync conflicts, dictionary parsing and widgets.

## License

Code: [MIT](LICENSE). Data and third-party sources: [KAYNAKLAR.md](KAYNAKLAR.md)
