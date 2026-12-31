# Torani Editor for Word: hosting and setup

## What's built

A Word add-in: a "Proofread" button on Word's Home tab opens a Torani Editor pane beside your document.

- English interface, with a switch to Hebrew (button at the top, or in Settings).
- Settings for how abbreviations are written (״ Hebrew gershayim, " straight or ” curly), shortened words (׳ ' ’), and quotations (as written, "straight", “curly” or „low-high”). Quotations opened and never closed are always flagged.
- Each abbreviation (ראשי תיבות) can be swapped for its full spelling. Where there are several readings (as with ע״ה), each is offered.
- Where a spelling appears two ways (Shabbos and Shabbat, or חובותיו and חבותיו), a "Why?" link explains the difference and which form is more common in the Torah library.
- All the earlier checks: typos against 454,000 Torah-library words, final letters, punctuation and spacing, repeated words, brackets, keyboard-layout slips.
- Fixes go straight into the document, one at a time or all of a kind. Word's own Undo (Ctrl+Z) reverses them.
- Your document never leaves your computer. The pane only downloads its own files from the hosting site.

Files: `word-addin/` (taskpane.html, taskpane.js, commands.html, assets/, manifest.template.xml, build.sh) plus the shared `msgs.js`, `rules.js`, `words.js`, `words.txt`.

## Hosting: why it's needed and the best option

Microsoft requires an add-in's pane to load from a secure (https) website. It can't be served from claude.ai, because Word has to load Microsoft's Office script straight into the pane, and claude.ai pages run inside a protected frame.

**Recommended: GitHub Pages, in your own GitHub account.**
- Free, https, and stays up with no upkeep.
- Your Milon Torani download comes from GitHub, so your filter likely allows GitHub. It may still block the github.io pages address, which is worth a quick test.
- The add-in's files would be public (the code and word list only, nothing of yours).
- What I need from you: connect GitHub to Claude, and say yes to a new public repository (for example `torani-editor`). I'd create it, upload the files and turn on Pages. The address would be `https://<your-username>.github.io/torani-editor`.

Other options, if your filter blocks github.io:
- **Cloudflare Pages** or **Netlify:** also free. You'd make an account and drag the folder onto their site; I'd prepare the folder.
- **Your own website,** if you have one with https.

## Loading it in Word (Windows, Word 2016 or later, or Microsoft 365)

Do this once, after the files are hosted and I've sent you `manifest.xml`.

1. Make a folder, for example `C:\ToraniAddin`, and put `manifest.xml` in it.
2. Share the folder: right-click it > Properties > Sharing > Share… > Share. Note the network path it shows, like `\\YOUR-PC\ToraniAddin`.
3. In Word: File > Options > Trust Center > Trust Center Settings… > Trusted Add-in Catalogs.
4. Paste the network path into "Catalog Url", click "Add catalog", tick "Show in Menu", then OK twice.
5. Close Word completely and open it again.
6. Home > Add-ins (or Insert > My Add-ins) > Shared Folder > Torani Editor > Add.
7. A "Proofread" button appears on the Home tab. Click it to open the pane, then "Check document".

If your My Add-ins window shows "Upload My Add-in", you can use that instead of steps 1–5: choose the manifest.xml file and click Upload.

## Not tested yet

I couldn't run Word here. I tested the pane with a stand-in for Word that behaves like its document API, and the checks themselves with sample texts. The first real run in Word may turn up small issues, which I'd fix right away.
