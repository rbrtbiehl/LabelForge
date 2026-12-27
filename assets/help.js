"use strict";
// Plain text only. Help must be safe to open with a live printer connected.
const helpTopics=[
  ["First label in five steps",[
    "Choose New label for plain text, or Switch label type for a collection. Edit the main and second lines. Use Undo to recover the previous draft.",
    "Choose Artwork to add an icon, logo, QR code or barcode. For text only, choose None.",
    "Open Tape to set the design length, margins and frame. Expand the preview to check both edges.",
    "Select Save, give the design a name, then choose Save design. Find it again under Designs.",
    "For a P12, connect and choose Print. Check the preview and quantity. Only Send starts a Bluetooth job. Start with one copy and inspect the tape."
  ]],
  ["Connect a P12 on Linux or Android",[
    "Load 12 mm continuous tape, close the lid and power on. Close Print Master and disconnect other phones or computers using the printer.",
    "Enable Bluetooth. On Android allow Nearby devices. Android 8–11 may need Location for scanning. Choose Connect P12 and select your printer. On Linux use a powered BlueZ adapter.",
    "For Android Classic, pair in system settings first and use Tools → Paired P12. Linux uses BLE. Optional reconnect in Printer & tape remembers the last successful BLE device.",
    "In Tools → Printer & tape, refresh BLE status to check the lid, tape and battery. Unknown means no reliable reading. Check the cartridge by hand. Classic has no BLE status."
  ]],
  ["Faded, striped, clipped or blank labels",[
    "Fading or gaps across text and borders partway along a strip? Check that the app shows 1.1.1 or later. The new Bluetooth timing was tested on 40 mm and 60 mm P12 strips on Linux.",
    "If the whole strip is faint, check power, cartridge seating and media compatibility. For imported images adjust the black threshold and dithering. Artwork darkness changes pixels only.",
    "For clipping, increase length, center the text or move a layer away from the edge. Reset the printer profile if the entire design shifted. Check the expanded preview.",
    "If output stops, inspect the tape and output log before retrying. Stop cannot recall buffered data. After a partial job, power cycle the printer and reconnect. Never assume a failed transfer printed nothing."
  ]],
  ["Copies, batches and CSV",[
    "Batch accepts one name per line or a UTF-8 CSV with the optional header name,note. Insert {name} and {note} into text or codes. Rows override sequence count.",
    "For numbered strips, use {n}, set First number and choose the sequence count. {date} is today and {due} adds the selected days.",
    "Review sets copies of each row. Three names with two copies produce six labels in row order. Each request allows up to 50 labels. Length estimates exclude feed unless the profile includes it."
  ]],
  ["Held jobs, duplicate warnings and Stop",[
    "Choose Hold in queue from Review. Tools → Print queue holds up to 20 jobs, subject to storage. A held job keeps the original artwork even if you edit the draft later.",
    "Review a job before sending or cancel it individually. Nothing sends automatically on reconnect. Matching recent artwork prompts a warning, even after restart.",
    "Bluetooth delivery only confirms a transfer. Inspect the physical label before marking Tape checked or Missing / partial. System printer jobs are managed by your operating system."
  ]],
  ["Templates, fonts, artwork and layers",[
    "Choose Templates to search by name or collection. Choose Save → Reusable template to make a personal collection. Check fixed text and codes before sharing.",
    "Use Browse fonts to preview typefaces. Artwork includes search, category filters, Comedy and logo import. Save favorites from Tools. For a logo, Remove background samples the upper-left color.",
    "In Layers choose Edit as layers. Drag an object to move it or use the blue handle to resize. Snap aligns to millimeters and centers. Select a text layer to curve it. Locked items must be unlocked before editing.",
    "Save before returning to quick layout. Returning removes layer edits. The ruler and selection guides stay off the exported artwork."
  ]],
  ["Product profiles, lots and QR codes",[
    "Open Designs → Product profiles. Enter a name and verified values with units. Generate a lot ID or enter your own. Check that the ID is unique before use.",
    "Apply fills matching placeholders such as {brand}, {strain}, {weight}, {lot}, {harvest}, {cure} and {packed}. Enter missing bracketed fields before sending.",
    "For a lab QR label enter a short HTTPS report link. Use black on white, preserve the white space around codes and scan a sample before a batch. Verify warnings and regulatory requirements independently."
  ]],
  ["Backups, recovery and library sync",[
    "Tools → Export designs and draft creates a JSON backup. Import appends copies. A full 499-design backup needs an empty library. Find its extra draft under Designs → Open recovered backup draft.",
    "Designs → Versions keeps up to 15 local snapshots. Open an older draft, then Save a copy. Export before uninstalling, switching installations or clearing app data.",
    "For product profiles and saved designs use Library sync. Export a library file, transfer it privately, then merge on the other device. Merge the combined file back to update both. Changed items stay separate. This is manual file transfer."
  ]],
  ["Tape calibration and cost",[
    "Tools → Printer & tape stores named profiles. Enter roll price and length for estimates. Leave extra feed at zero until measured.",
    "Calibration loads a 40 mm reference into the draft without printing. Use the measured cut length and horizontal error from a sample to calculate settings. Save the profile and check alignment before a batch."
  ]],
  ["Other printers, PDF, SVG and PNG",[
    "Tools → Export or use a system printer works with the current label. PNG preserves pixels. PDF and SVG scale proportionally to the chosen output width.",
    "For another printer, review the current label and open the system dialog. Check paper size, margins, scale and copies there. Linux needs a printer driver and GTK Cairo bindings. Android needs a compatible print service."
  ]],
  ["Local AI with Ollama",[
    "Start Ollama with an installed text model on the same device. Open Local AI, choose a model and describe the label. Try a vintage coffee label with a lot field.",
    "Generate variations offers editable layouts. Draw a monochrome icon works best with simple shapes. Check all generated wording, numbers and artwork before applying.",
    "Unless paired to a desktop the app connects to 127.0.0.1 on port 11434. On Android this means the phone unless you configure the USB route described in the README. No model is bundled."
  ]],
  ["Updates and troubleshooting",[
    "Tools → Check for updates shows the installed version. Choose Install to verify the download and open the system installer, or Later to defer. Back up first. Android may request permission to install from LabelForge.",
    "The startup check can be turned off. Offline editing and this guide work without GitHub. If a connection fails, note the version and Bluetooth log in Tools. Remove device addresses and personal details before sharing logs."
  ]]
];
function helpMenu(){
  dialog("Help & how-to",'<p>LabelForge '+installedVersion+' · Offline guide</p><input id="helpQuery" type="search" aria-label="Search help" placeholder="Search for fading, backups, QR…" autocomplete="off"><p role="status" id="helpCount"></p><div id="helpResults"></div>'+btn("Back to Studio tools","toolsMenu()"));
  const query=$("#helpQuery");
  query.oninput=()=>{
    const terms=query.value.toLowerCase().trim().split(/\s+/);
    const matches=helpTopics.filter(([title,steps])=>terms.every(t=>[title,...steps].join(" ").toLowerCase().includes(t)));
    $("#helpCount").textContent=matches.length?matches.length+(matches.length===1?" topic":" topics"):"No results. Try a shorter search.";
    $("#helpResults").innerHTML=matches.map(([name,steps],i)=>'<details '+(i===0?"open":"")+'><summary>'+esc(name)+'</summary><ol>'+steps.map(step=>'<li>'+esc(step)+'</li>').join("")+'</ol></details>').join("");
  };
  query.oninput();
}
