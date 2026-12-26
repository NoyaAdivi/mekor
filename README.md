<div>

<p align="center">
  <a href="https://noyaadivi.github.io/mekor/"><img src="docs/readme/banner-en.svg" width="100%" alt="Mekor: Ask your course materials, get the answer with the page"></a>
</p>

<p align="center"><a href="README.he.md"><img src="docs/readme/lang-he.svg" height="44" alt="לגרסה בעברית"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/Live_site-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Live site"></a>
  <a href="#how"><img src="https://img.shields.io/badge/How_it_works-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="How it works"></a>
  <a href="#run-locally"><img src="https://img.shields.io/badge/Run_it_yourself-EFEBFD?style=for-the-badge&logo=rocket&logoColor=5A4FC0" alt="Run it yourself"></a>
</p>

<p align="center">
  <a href="https://github.com/NoyaAdivi/mekor/deployments"><img src="https://img.shields.io/badge/GitHub_Pages-live-DCF5EC?labelColor=4E45A8&logo=githubpages&logoColor=white" alt="GitHub Pages"></a>
  <a href="https://github.com/NoyaAdivi/mekor/commits/main"><img src="https://img.shields.io/github/last-commit/NoyaAdivi/mekor?color=E6E2FB&labelColor=4E45A8" alt="Last commit"></a>
  <a href="https://github.com/NoyaAdivi/mekor/search?l=javascript"><img src="https://img.shields.io/github/languages/top/NoyaAdivi/mekor?color=E6E2FB&labelColor=4E45A8" alt="Top language"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-FDE8EC?labelColor=4E45A8" alt="MIT"></a>
</p>

<h3 align="center">Ask your course materials, get the answer with the page 📚</h3>

<p align="center">
  Mekor turns <b>course summaries, slides and PDFs</b> into a source you can ask.<br>Type a question in your own words and get an answer, <b>with the exact page next to every sentence</b>.<br>It all runs in the browser: no server, no sign up, and your files never leave your computer.
</p>

<!-- new -->
<p align="center"><a href="https://noyaadivi.github.io/mekor/"><b>✨ New:</b></a> 📝 A multiple choice exam from your material, with page sources · 🔁 Cards you missed come back more · 🔊 Read the answer aloud</p>

<table align="center">
  <tr>
    <td align="center" width="25%"><a href="engine.js"><b>🔎 BM25 search</b></a><br><sub>with Hebrew prefix handling</sub></td>
    <td align="center" width="25%"><a href="app.js"><b>📄 A source per sentence</b></a><br><sub>exact file and page</sub></td>
    <td align="center" width="25%"><a href="engine.js"><b>📤 PDF, Word, PowerPoint</b></a><br><sub>read page by page</sub></td>
    <td align="center" width="25%"><a href="sw.js"><b>📲 Installable app</b></a><br><sub>works offline too</sub></td>
  </tr>
</table>

<p align="center">
  <a href="https://noyaadivi.github.io/mekor/"><img src="docs/social/mekor-github-en.png" width="100%" alt="Mekor: Ask your course materials, get the answer with the page"></a>
</p>

<p align="center">
  <a href="https://noyaadivi.github.io/mekor/"><img src="docs/social/screenshot-en.png" width="100%" alt="Mekor screens, in light and dark mode"></a>
</p>

<a name="what"></a>
<p align="center"><a href="#how"><img src="docs/readme/what-en.svg" width="100%" alt="What is Mekor"></a></p>

<table>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>📤 A course library</b></p>
      <ul>
        <li><a href="engine.js"><b>PDF, Word, PowerPoint</b></a>, text, Markdown and HTML</li>
        <li>Every page is kept <b>with its number</b></li>
        <li>Drop several files at once</li>
        <li>Everything lives in <b>IndexedDB</b> in the browser</li>
        <li>A <b>sample course</b> in one tap</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>💬 Questions and answers</b></p>
      <ul>
        <li><a href="engine.js"><b>BM25 ranking</b></a> of overlapping chunks from every page</li>
        <li>Picks the <b>most relevant sentences</b></li>
        <li>A source number next to every sentence <b>opens the page with your words highlighted</b></li>
        <li>A <b>confidence</b> level for every answer</li>
        <li>Ask about one file only</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>🤖 Gemini, no key needed</b></p>
      <ul>
        <li>The answer is <a href="api/ai.js"><b>written as a paragraph</b></a>, with a daily limit</li>
        <li><b>Only from the pages found</b>, with [1] [2] after every claim</li>
        <li>Turn it off and everything still works, from the original sentences</li>
      </ul>
    </td>
  </tr>
  <tr valign="top">
    <td valign="top" width="33%">
      <p><b>🎯 Exam practice</b></p>
      <ul>
        <li>Cards <a href="app.js"><b>made by themselves</b></a> from the titles in your material</li>
        <li>Formulas like <b>O(log n)</b> become fill in questions</li>
        <li>Counts of "I knew it" and "Review again"</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>♿ Accessible and calm</b></p>
      <ul>
        <li><a href="noya-kit.js"><b>A draggable accessibility button</b></a> in the site's own soft pastels</li>
        <li><b>Dark mode</b>, Hebrew and English in one tap</li>
        <li><b>Undo</b> on almost every action</li>
        <li>Accessibility statement, privacy and terms</li>
      </ul>
    </td>
    <td valign="top" width="33%">
      <p><b>✨ Nestly design</b></p>
      <ul>
        <li>Its own <a href="theme.css"><b>study notebook design</b></a>: a notebook-colored menu, punched pages with a margin line, highlighted titles, and a marker that highlights the answer and pops up its page. The home page is an open notebook: a slightly tilted page, the progress ring across the top, and titles that get highlighted as they appear.</li>
        <li>A <b>fixed menu</b> that stays in the same place on every page, with plain buttons for language, dark mode, help and FAQ</li>
        <li><a href="fx.js"><b>Ripples, sparkles</b></a> and confetti on a good answer</li>
        <li><a href="faq.js"><b>A searchable FAQ</b></a></li>
      </ul>
    </td>
  </tr>
</table>

<a name="how"></a>
<p align="center"><a href="#tech-stack"><img src="docs/readme/how-en.svg" width="100%" alt="How it works"></a></p>

</div>

```mermaid
flowchart LR
  N0(["📤 File"])
  N1(["📄 Pages"])
  N2(["🧩 Overlapping chunks"])
  N3(["🔎 BM25"])
  N4(["✍️ Sentences + source"])
  N5(["💬 Answer"])
  N0 --> N1
  N1 --> N2
  N2 --> N3
  N3 --> N4
  N4 --> N5
  style N0 fill:#E6E2FB,stroke:#4E45A8,color:#4E45A8
  style N1 fill:#EFEBFD,stroke:#6F63D0,color:#4E45A8
  style N2 fill:#DCF5EC,stroke:#2F8F6F,color:#4E45A8
  style N3 fill:#E6E2FB,stroke:#4E45A8,color:#4E45A8
  style N4 fill:#EFEBFD,stroke:#6F63D0,color:#4E45A8
  style N5 fill:#DCF5EC,stroke:#2F8F6F,color:#4E45A8
```

<div>

<p align="center"><sub>Every file is split into pages, every page into overlapping chunks of about 70 words, and the search ranks them with BM25. The logic: <a href="engine.js">engine.js</a></sub></p>

<a name="tech-stack"></a>
<p align="center"><a href="#run-locally"><img src="docs/readme/stack-en.svg" width="100%" alt="Tech stack"></a></p>

<p align="center">
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/HTML5-D4EBFB?style=for-the-badge&logo=html5&logoColor=1B2D5C" alt="HTML5"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/CSS3-D4EBFB?style=for-the-badge&logo=css&logoColor=1B2D5C" alt="CSS3"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/Vanilla_JS-D4EBFB?style=for-the-badge&logo=javascript&logoColor=1B2D5C" alt="Vanilla JS"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/IndexedDB-DCF5EC?style=for-the-badge&logo=googlechrome&logoColor=22745A" alt="IndexedDB"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/PDF.js-DCF5EC?style=for-the-badge&logo=mozilla&logoColor=22745A" alt="PDF.js"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/Gemini_API-EFEBFD?style=for-the-badge&logo=googlegemini&logoColor=5A4FC0" alt="Gemini API"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/PWA-EFEBFD?style=for-the-badge&logo=pwa&logoColor=5A4FC0" alt="PWA"></a>
<a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/GitHub_Pages-FDE8EC?style=for-the-badge&logo=githubpages&logoColor=B2465E" alt="GitHub Pages"></a>
</p>

<a name="run-locally"></a>
<p align="center"><a href="#contact"><img src="docs/readme/run-en.svg" width="100%" alt="Run it yourself"></a></p>

1. Get the code: click **Code** above and then **Download ZIP**, or `git clone https://github.com/NoyaAdivi/mekor.git`
2. In the folder run any static server, for example `npx serve .` or `python -m http.server`
3. Open the address it prints in the browser, and that's it. No build step and no dependencies.

</div>

<details>
<summary><b>📂 Project structure</b></summary>

```
mekor/
├── index.html            App shell
├── app.js                Questions, library, practice
├── engine.js             File reading, BM25 search, answers
├── samples.js            Sample course
├── styles.css            Shared layout, fixed menu, dark mode
├── app.css               Components of this site
├── theme.css             The site's own design
├── theme.js              The motion of that design
├── core.js               Navigation, sheets, language, toasts
├── noya-kit.js           Draggable accessibility button + dark mode
├── noya-app.js           FAQ, installable app
├── fx.js                 Ripples, sparkles, motion
├── faq.js                The questions and answers
├── sw.js                 Service Worker for offline
├── manifest.webmanifest  Install settings
├── logo.svg              Animated logo
└── docs/                 README graphics
```

</details>

<details>
<summary><b>🙏 Credits</b></summary>

[PDF.js](https://mozilla.github.io/pdf.js/) (Apache 2.0) · [mammoth.js](https://github.com/mwilson/mammoth.js) (BSD) · [JSZip](https://stuk.github.io/jszip/) (MIT) · Fonts [Rubik](https://fonts.google.com/specimen/Rubik) and [Varela Round](https://fonts.google.com/specimen/Varela+Round) (SIL OFL) · Design based on [Nestly](https://github.com/NoyaAdivi/nestly)
</details>

<div>

<a name="contact"></a>
<p align="center"><a href="https://www.linkedin.com/in/noya-adivi/"><img src="docs/readme/footer-en.svg" width="100%" alt="Built by Noya Adivi"></a></p>

<p align="center">
  <a href="https://noyaadivi.github.io/mekor/"><img src="https://img.shields.io/badge/Open_Mekor-D4EBFB?style=for-the-badge&logo=googlechrome&logoColor=1B2D5C" alt="Open Mekor"></a>
  <a href="https://www.linkedin.com/in/noya-adivi/"><img src="https://img.shields.io/badge/LinkedIn-EFEBFD?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0iIzVBNEZDMCIgZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDMtMy4wNC0xLjg1LTMuMDQtMS44NiAwLTIuMTQgMS40NS0yLjE0IDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NlY5aDMuNTZ2MTEuNDV6TTIyLjIyIDBIMS43N0MuNzkgMCAwIC43NyAwIDEuNzN2MjAuNTRDMCAyMy4yMy43OSAyNCAxLjc3IDI0aDIwLjQ1Yy45OCAwIDEuNzgtLjc3IDEuNzgtMS43M1YxLjczQzI0IC43NyAyMy4yIDAgMjIuMjIgMHoiLz48L3N2Zz4=" alt="LinkedIn"></a>
  <a href="https://noyaadivi.github.io/noya-website"><img src="https://img.shields.io/badge/Portfolio-DCF5EC?style=for-the-badge&logo=githubpages&logoColor=22745A" alt="Portfolio"></a>
  <a href="https://github.com/NoyaAdivi"><img src="https://img.shields.io/badge/More_projects-FDE8EC?style=for-the-badge&logo=github&logoColor=B2465E" alt="More projects"></a>
</p>

</div>
