# LabelForge 1.5.1 · Current stable

Design and print monochrome labels on Linux Mint and Android. The editor works offline with 1,631 templates, 507 typefaces and 31 collections. Open **Tools → Learn** for a walkthrough or **Tools → Help & how-to** for searchable instructions.

[Linux installer](https://github.com/rbrtbiehl/LabelForge/releases/download/v1.5.1/LabelForge-1.5.1.deb) · [Android APK](https://github.com/rbrtbiehl/LabelForge/releases/download/v1.5.1/LabelForge-1.5.1.apk) · [Optional template packs](https://github.com/rbrtbiehl/LabelForge/releases/download/v1.5.1/LabelForge-1.5.1-packs.zip) · [Checksums](https://github.com/rbrtbiehl/LabelForge/releases/download/v1.5.1/SHA256SUMS) · [Comparison PNG](https://github.com/rbrtbiehl/LabelForge/releases/download/v1.5.1/LabelForge-1.5.1-quality.png)

Export a backup before upgrading. The packs duplicate built-in categories. Extract and import individual JSON files only if you want editable library copies. On Linux, run `./Preview.sh` from the source folder to try a separate library and printer settings.

## New in 1.5.1

Open **Tools → Printer & tape** and choose **D · Maximum Black** (the default for new setups) and **6 ms**. Select **Save & use** to apply your choice. Existing profiles keep their settings. Use a separate profile name for each cartridge.

**Compare four weights on one strip** previews Economy, Standard, High Quality and Maximum Black. Save the PNG to compare in Print Master at 64 × 12 mm, with scaling and filters disabled where possible. Review one strip requires an explicit send. Look for open spaces in 8 and B, continuous lines and matching black blocks. Choose the clearest type. Maximum Black can close small gaps.

The presets change artwork coverage. They cannot increase the heat of a solid black dot. QR and barcode designs use Standard. The experimental 7–9 ms settings space Bluetooth LE writes farther apart and can cause fading. They do not set motor speed. The six setup writes match the [published Print Master initialization capture](https://github.com/PepperPhil/phomemo_p12/blob/master/phomemo/print_p12.py).

QR and barcode designs use Standard to preserve gaps. Inverted designs and logos skip thin-stroke reinforcement. Bluetooth LE packet spacing is adjustable from 6 to 9 ms. It does not control the motor. Longer gaps may cause fading.

### Testing status

The Linux editor and local Ollama workflow have been tested on desktop. The Android APK was signed and the print packets compared against Linux. Physical Android operation, camera capture, cross-device sync and the new thermal exports still need hardware testing. Physical Linux P12 tests covered all four weights and detailed strips at 6, 7 and 8 ms. C and D gave the clearest lettering on the tested cartridge. The three timings looked similar. Check a single strip before printing a batch.

## New in 1.5.0

- Choose Tools → Learn for five guided exercises. Batch → Map CSV columns loads a header row and up to 50 data rows into {name} and {note}.
- Tools → Desktop link supports optional automatic merges every five minutes while open. This is an additive shared library. Edits can produce two versions and deleted records can return. Pair only trusted devices. The desktop copy is stored in library.json beside the pairing file. Back up libraries first.
- Linux can read photos locally with tesseract-ocr, python3-pil and libzbar0. Camera capture uses ffmpeg and /dev/video0. Android uses the camera app thumbnail or a full photo via the picker, then the paired Linux companion for recognition. Confirm before sending. Use a full photo for small type. Confirm text manually.
- Tools → Tape inventory stores remaining tape and spare rolls per profile. Set the starting length before sending. Only Tape checked jobs deduct estimates. Correct partial prints manually. Raw ZPL and ESC/POS exports use a 96-dot raster, independent of the system output width. These files are untested on physical printers.
- Tools → Recovery & versions offers a 15-minute local check for changes while the app is open. Keep an external backup too. Stable updates remain the default. The optional Beta feed checks recent GitHub prereleases with tags like v1.6.0-beta.1 and links to Releases for manual installation.

Use Local AI to edit a quick design, preview variations, match a saved style or reorganize layers. Layout repair uses deterministic spacing. Model manager lists local models, disk sizes and Ollama memory usage. For remote Ollama on a trusted LAN only, run `python3 linux/companion.py PRIVATE_IPV4` on Linux with OpenSSL installed. Privately transfer the generated pair.json to the desired device and import under Tools → Desktop link. It contains an access token for AI, image recognition and shared library data. Never share key.pem. Stop the server with Ctrl+C. To revoke all pairings, stop it and move pair.json out of its directory before restarting. Certificates last one year. No port forwarding. Disconnect switches AI back to this device.

Open Tools → Workspaces to select General, Kitchen, Workshop, Business or Cannabis. Export built-in collections as portable JSON packs. Use Frames and choose a top motif for paired borders. The catalog includes 1,631 editable presets, 507 typefaces, 512 frame options including None, 11,264 expression variants across 64 comic subjects, and badge combinations of existing symbols. Fontsource supplied the additional 318 Latin font files with individual licenses in assets.


Open **Studio** next to Expand. Smart layout previews the first label and checks the other rows for fit. Shortest finds a shared whole-millimeter length for quick layouts with at least 14-dot type. Inspect print flags thin lines, dense coverage and overlapping bounds. Use a ruler to calibrate Actual size after changing screens or zoom. Always verify codes on tape.

Use **Layers → Select multiple** to arrange unlocked objects. Drag a grouped member to move the group. Duplicate copies the group. Logo layers and quick logos support Image studio. Browse fonts has a live sample field. Brand kits and the last ten cached jobs (subject to space) stay on this device outside design backups. Only operator-confirmed jobs appear under Confirmed reprints. Review frozen dates and lot codes carefully. Matching sets creates individual strip previews from quick fields.

Run `python3 tests/pro.py` with Playwright and Chromium for simulated studio and reprint checks.

[Download the latest stable release](https://github.com/rbrtbiehl/LabelForge/releases/latest). Choose the DEB for Linux Mint or the APK for Android. Back up your designs before updating.

For a first label, choose New label, enter text, check the preview, connect the printer and review one copy before sending. Open **Tools → Help & how-to** on either platform to search the offline guide. Try “fading”, “backup” or “CSV”.

### P12 fixes in 1.1.1

Both platforms now pause 6 ms between raster chunks instead of 22 ms. The P12 lid indicator treats 0x98 as closed and 0x99 as open. The Linux tests produced solid blacks across both 40 mm and 60 mm strips. If streaks return, check the cartridge and power before trying one copy. Check the tape before resending an interrupted job.

Design monochrome labels on Linux and Android. Preview layers, artwork, QR codes and CSV batches offline. Printing requires a compatible Phomemo P12. The optional AI feature uses a local Ollama service.

Download the .deb or APK from the repository’s Releases page. See SHA256SUMS for file checksums.

## Version 1.1

### Recovery and organization

- Backups exported by 1.0 with 499 designs and the draft now restore on an empty device. The extra draft appears under **Designs → Open recovered backup draft**. Open it and export before clearing the recovery slot. Import never replaces the current draft automatically. Smaller legacy imports still append the draft as a saved copy. Merge files via Library sync when combining libraries.
- **Designs → Versions** keeps up to 15 local snapshots of the draft, library, recovered draft and product profiles after edits settle. Use the save button to take one immediately. Updates request a snapshot when enabled. Snapshots and local storage share the device's storage limits. Clearing app data can remove them all. Keep independent JSON files.
- **Save → Reusable template** clears batch rows and product fields. Fixed text, codes, imported graphics and fonts remain. Find these under **Templates → My templates**. Search by folder, tags or name in Designs. Use Favorites for built-in templates, icons and fonts.
- **Designs → Library sync** offers manual, two-way file merging. Export a library file, privately transfer it to the other device, merge there, then export and merge the combined file back. Saved designs and product profiles travel together. Identical records are skipped. Conflicting edits remain as separate copies. Deletions, preferences, draft, queue, device identifiers and history stay local. Use **Export designs and draft** separately for a draft backup.
- **Product library** stores up to 200 reusable profiles. Use {cure}, {lab}, {warning} and {info} alongside earlier fields. Generate a dated randomized lot ID, check uniqueness against your records, and verify all product information yourself. Lab QR uses the HTTPS URL you enter. The app does not fetch the report. Use short links and test readability before relying on printed codes.

### Layout and artwork

Expand the preview for zoom controls. The ruler shows design millimeters, independent of screen size. In Layers enable snapping to millimeters, centers and nearby items. Text automatically fits the layer, with optional top arc, bottom arc and circular paths. Enlarge the box if glyphs cannot fit. Logo background removal uses the top-left color and connected matching pixels. Inspect the result and use Undo if needed.

Local AI offers several layouts for the same wording and can remember a preferred style. Draw a monochrome icon asks the local text model for up to 16 geometric shapes and renders them as a 96-dot image. No executable model output is accepted. This works best for simple symbols. Review results before applying them.

### Printer controls

- **Studio tools → Printer & tape** stores named settings for software darkness, lateral offset, roll length, price and extra feed. The threshold changes artwork without changing heating parameters. Calibration loads a reference draft only. Measure a real sample separately before using the calculator. Price is approximate and assumes dollars. Feed defaults to zero until measured.
- Reconnection is opt-in, limited to the last successful BLE printer at editor startup. It does not retry print jobs. Refresh BLE status explicitly requests experimental battery, tape and lid readings over FF03 when available. Unknown readings are not evidence of readiness. Android Classic has no status polling. The output log records operator checks separately from Bluetooth transmission.
- **Review print → Hold in queue** saves up to 20 frozen jobs within available local storage. Review each independently or cancel it. A send removes a held entry before transmission. No interrupted request is automatically repeated. The last 50 Bluetooth requests support duplicate warnings, including after restart. Compare the actual tape before confirming a repeat. Stop cannot retract buffered data.
- **Studio tools → Export or use a system printer** offers PNG, PDF, SVG and a separate system print dialog for the current label. Android needs a compatible print service and Linux needs a configured driver with GTK Cairo bindings. Additional tape widths from 6 to 50 mm scale the artwork proportionally. Confirm size, margins, orientation and copies in the driver. Bluetooth remains 12 mm only. Other sizes do not gain print resolution through scaling. The operating system owns jobs submitted through its dialog.
- The two physical Linux P12 tests covered Bluetooth LE. Android devices, P12 Pro, Bluetooth Classic, calibration and other print drivers still need hardware checks.

## Install

Run ./LabelForge from the extracted source folder on Linux, or install the .deb and open LabelForge from the application menu. The desktop app requires Python 3, GTK 3, WebKitGTK 4.1, python3-gi, python3-dbus and BlueZ. Install python3-gi-cairo for system printing. Use the same launch location for consistent WebKit storage. Back up designs before switching installations. Android 8+ needs a current System WebView. The public Android app uses the org.labelforge.studio identifier and a separate signing key. Export a JSON backup before switching from a private preview. Import that file from Studio tools in the new app. The two apps share an editor and JSON backup format. Automatic merging is off until you pair a desktop and enable it.

## Print quantity and updates

Print opens a review window. Use the minus and plus controls or enter a quantity. For batches, this means copies of each row or sequence number. The review shows the total label count and artwork length before feed. A single request is limited to 50 labels. The control starts with the Batch setting and affects this request only. Connecting, changing quantity and closing the window never send a job. Check the total before choosing Send. Recent requests remember the quantity used.

LabelForge checks GitHub for the latest stable release in the background each time the editor opens. Offline or up-to-date launches stay quiet. To disable this or check manually, open **Studio tools → Check for updates**. GitHub receives the network request including your IP address. No designs, printer addresses or AI prompts are sent.

Choose **Later** to skip this launch. **Install** downloads the matching package, checks its SHA-256 against GitHub release metadata and opens your system installer for confirmation. Save work and back up your library first. Android checks the app ID, signing certificate and version code and may ask you to allow installs from LabelForge. On Debian-based Linux use a graphical .deb installer and reopen the app after installation. Source installations need to switch to the system launcher after installing the package. The 1.0.0 app needs a one-time manual upgrade from Releases to enable these checks.


## New collections

Use Switch label type to choose Psychedelic, Edibles or Rosin jars. Each contains 12 editable layouts. The rosin designs are 36–76 mm strips before mechanical feed, for 12 mm continuous tape. Measure the jar before choosing a length. The edible templates distinguish THC per piece from THC per package. Enter the verified amount with units. These examples do not establish regulatory compliance.

Under Artwork → Comedy, filter by character group, character, eye expression and mouth. The 11,264 combinations use 64 original drawings, 22 expressions and eight mouths. Labels are stored locally and are never included in the software packages.

## Create a label

Use Switch label type above the preview to browse 1,631 templates across 31 categories. Templates shows a mix of categories. Search or filter without changing your draft. Cannabis has 127 presets and its own Artwork filter with 80 custom marks and 30 new engraved illustrations. The library contains other presets across the remaining categories. New label starts a simple text strip. Undo restores the previous draft, including after a template change. Designs holds saved copies and recent requests. Choose a card, fill in product fields with verified data and units, and adjust both lines. Brackets mark missing values. Review blocks unfilled product fields. The templates are editable starting points and carry no compliance certification. Check every claim, warning and value yourself.

Available product tokens include {brand}, {strain}, {kind}, {weight}, {lot}, {thc}, {cbd}, {terps}, {harvest} and {packed}. Templates start fresh. Save a copy to reuse populated fields. Browse fonts previews the current first line in 189 bundled typefaces. Artwork has 20,574 searchable icon names including aliases, theme filters and image import. The Frames gallery offers 28 borders and a borderless option. The app stores designs and recent requests locally.

## Frames and ornate layouts

Use Frames to see border samples, then choose a frame to apply it to the current draft. Frames → Browse 28 ornate templates opens the full collection, including 16 cannabis designs. Templates → Ornate opens the same filter. Select a card to load it. Undo restores your last layout. These designs use 76 mm of 12 mm continuous tape before feed. Edit the values in Fields and select individual illustrations, dividers and type in Layers. All product data starts empty. Try Artwork → Cannabis or search for engraved in the icon picker. The first 30 choices in the Cannabis filter are the new illustrations.

Quick layouts reserve room for decorated borders. For layered labels check the top and bottom 16 dots and the outer 24 dots at each end before printing, especially after changing length. Fine strokes, negative space, code scanning and feed still need physical checks.

## Layers

Choose Layers, then Edit as layers to convert a quick design into movable items. Conversion uses the current preview to set the length and positions. Check the result, especially long names and batch values. Add text, icons, images, QR codes, Code 128 barcodes, lines, boxes or ovals. Up to 40 layers are supported. Use the stack to select overlapping objects. Drag on the tape to position an item and drag its blue corner to resize. Numeric controls allow finer changes, including rotation. Hide, lock, duplicate, remove or change stacking order. The blue outline is excluded from exported and printed images. Locking a layer prevents direct edits. A hidden layer does not print.

Layer coordinates use horizontal center as a percentage and vertical center in dots from the top of the 88-dot print area. Width and height are in dots. Use Fields for product tokens and Batch for variable names, dates and sequences. Length is fixed in layer mode. Keep codes at their original size or larger, in 90-degree increments. Verify scanning on real tape before producing batches. Save before returning to the original quick layout to retain both versions. Transfer layered JSON backups between 1.0 apps. Older versions cannot read the new layers and artwork reliably.

## Local AI

Open Local AI, choose an installed Ollama text model and describe the label. The default is qwen2.5:7b when present. Try “Vintage cannabis jar label for Blue Dream with leaf art and room for net weight”. Inspect the preview and select Use this draft to edit it. Undo returns to the previous design. Models can misread a prompt or invent text. The draft has no print, file or Bluetooth controls. Generation sends your prompt, settings and schema to Ollama. Editing also sends the quick wording and selected style. Use a trusted local installation and locally stored models. No models are bundled or pulled.

Without pairing the AI clients use the loopback address 127.0.0.1 port 11434, without redirects. Android requests INTERNET for local AI and GitHub updates. The editor and Bluetooth features work without Ollama. Android can use a compatible local Ollama service or reach desktop through an authorized USB debugging connection. With adb installed and the selected Android device connected, run:

    adb reverse tcp:11434 tcp:11434

Remove that USB route with:

    adb reverse --remove tcp:11434

This makes the desktop service available to apps on the connected device while the route is active. Use only trusted devices. No LAN exposure or remote provider is required.

## P12 transport

On Linux, Connect P12 scans powered BlueZ controllers and merges sightings by address. Pick the printer explicitly. Only BLE FF00 / FF02 is supported on Linux. Disconnect releases a connection opened by this app and leaves a pre-existing OS connection intact. Android also offers paired Classic serial. The review screen shows the exact number of labels and artwork length. Sending requires a separate click. There is no automatic retry. A stopped or failed request may have already printed. Inspect the tape before any further action.

## Verification and packaging

The P12 profile is experimental. Android hardware testing remains open. Check a single short strip before any batch. Run python3 tests/transport.py for simulated writes, python3 tests/packet_parity.py for Java and Python packet comparisons (JDK required), and python3 tests/help_ui.py for offline help (Playwright with Chromium). Run /usr/bin/python3 tests/linux_ui.py and optionally tests/ai_ui.py in a disposable desktop profile. The second uses the local Ollama service. Neither sends data to a printer. Run bash package.sh after the Android build to create the Debian package, APK copy, source ZIP and checksums. The key and its password must stay outside the distributed files.

## Bag labels

Open Templates and choose Gift bags, Parts bags, Freezer bags or another starter. Edit the two lines, switch Artwork to Icon, Logo, QR, Barcode or None, and use Tape to control frame, margins and length. Drag the text as a group. Save makes a copy. A logo or imported font travels with the saved design. Only use fonts and images you have permission to use.

For personalized bags use {name} on the first line and {note} or Bag {n} on the second. Paste one name per line into Batch or import sample.csv. A two-column UTF-8 comma-separated CSV can have an optional name,note header. List length overrides sequence count. Copies repeat the same number. The maximum is 50 strips in one request. Dates resolve at rendering in device local time. {due} is {date} plus the number of days you choose. Check dates before printing.

Use the top-right menu to export designs and the current draft as JSON for backup or transfer to the other device. Import appends copies. Recent requests are separate from saved designs. Local WebView storage is limited. Back up regularly, especially before uninstalling or clearing data. PNG exports are single label images.

## Optional future Android hardware check

1. Keep Print Master installed but close it on both devices. Turn the printer on with 12 mm continuous tape loaded. Use only one phone or tablet at a time.
2. Tap Connect P12. Grant Nearby devices permission. Android 8–11 may also need Location enabled for scanning. Choose only your own printer. Connecting alone sends no print job.
3. Save your design, then open the top-right menu and choose Load short P12 test strip. Tap Print, review one label, then Send to P12. Leave the app in front until it finishes. Stop disconnects and cannot recall buffered bytes.
4. Expect a right arrow beside TEST 123 inside a frame, with 40 mm of design plus mechanical feed. Check both long edges, direction, size and extra feed. Before a batch, scan any printed QR codes or barcodes. Paper output is unconfirmed even if the Bluetooth write succeeds.
5. If it fails, record what came out, any LEDs, the displayed error and a screenshot of the menu's Bluetooth log. Power cycle after partial output. If your P12 already supports Android system pairing, the menu also offers the paired Bluetooth Classic serial option. Skip that option for BLE-only printers.

## Scope and testing

Quick mode supports two lines and one graphic. Layer mode supports up to 40 items. Both modes share 12 mm continuous tape, 180° rotation and mirroring. There is no direct heat adjustment or cloud sync. Up to 300 mm per design. The protocol assumes 96 head dots with 88 active, 8 dots/mm, rotated monochrome raster, FF00/FF02 BLE or paired SPP. Print writes are paced independently of optional status requests. Feed, actual print area, connection profile and command handling need hardware validation. No Android runtime verification has been performed.

Built with Corretto JDK 17, Android SDK platform 35 and build tools 35.0.0 on Linux. Install those first, plus zip and openssl. To rebuild from this folder run

    BUILD_TOOLS="$ANDROID_HOME/build-tools/35.0.0" ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar" bash build.sh

The default build uses a local development key under sdk. For your own distribution set KEYSTORE to a protected key outside the checkout with a companion .pass file. Never commit either file. Builds signed with a different key cannot upgrade the published APK in place.

Run python3 test.py, tests/library_limits.py, tests/studio_plus.py, tests/print_review.py, tests/updates.py (after packaging), tests/ornaments.py, tests/collections_ui.py, tests/comedy.py and tests/editor.py with Python Playwright, Pillow and installed Playwright Chromium or set CHROME to a Chromium binary. Tests use a simulated Android bridge and locally intercepted assets, cover four widths, templates, CSV, logo and font imports, backups, batch limits, code rendering, clipping, persistence and byte comparison with Pillow. They do not exercise the native transport. No node build or remote assets needed.

For the optional pack archive run `python3 tests/export_packs.py` after packaging. The script validates each collection and refreshes SHA256SUMS. Additional tests include tests/packs.py, tests/ai_edit.py and tests/workflow.py. The loopback test tests/companion_test.py needs a local Ollama model, Tesseract, Pillow, libzbar, OpenSSL and an available loopback port 18443.

## References and credits

Experimental status query and reply values follow the [TapeSmith status module](https://github.com/essendyx/tapesmith/blob/main/src/tapesmith/status.py) and [decoder](https://github.com/essendyx/tapesmith/blob/main/src/tapesmith/protocol/status.py).

- P12 command format checked against https://pypi.org/project/phomemo-p12-tools/0.0.5/ and https://github.com/essendyx/tapesmith/tree/main/src/tapesmith/device/profiles
- Experimental GATT profile reference https://github.com/essendyx/tapesmith/blob/main/src/tapesmith/transport/ble.py
- Lucide 0.468.0 and lucide-static 1.96.0 icons, Material Design Icons 7.4.47, Tabler Icons 3.62.0, 504 additional Fontsource Latin fonts, Oswald, Lora, Space Grotesk, JsBarcode Code128, Papa Parse and Kazuhiko Arase's qrcode-generator. Licenses and notices in assets.
