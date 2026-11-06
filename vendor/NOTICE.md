# Bundled import libraries

- SheetJS Community Edition 0.20.3 — https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js — Apache-2.0 (SHEETJS-LICENSE).
- Mammoth.js 1.13.0 — https://github.com/mwilliamson/mammoth.js — BSD-2-Clause (MAMMOTH-LICENSE).
- PDF.js (pdfjs-dist) 6.5.438 — https://github.com/mozilla/pdf.js — Apache-2.0 (PDFJS-LICENSE).

File extraction runs in the browser. Dictionary requests go to https://dictionaryapi.dev/ and translation lookups to https://mymemory.translated.net/ only when the visitor clicks the lookup button. No API keys are embedded.

The online fallback dictionary under ../dictionary/ is derived from ECDICT (https://github.com/skywind3000/ECDICT), MIT license (ECDICT-LICENSE). It contains alphabetic words of 2–18 letters with Chinese translations; definitions are shortened for crossword clues. See dictionary/metadata.json for the source-file hash and entry count.
