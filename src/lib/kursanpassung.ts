function findElement(targets: string[]): HTMLElement | null {
  for (const t of targets) {
    try {
      if (t.startsWith("css=")) return document.querySelector(t.replace("css=", ""));
      if (t.startsWith("id=")) return document.getElementById(t.replace("id=", ""));
      if (t.startsWith("name=")) return document.getElementsByName(t.replace("name=", ""))[0];
      if (t.startsWith("xpath=")) return document.evaluate(t.replace("xpath=", ""), document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue as HTMLElement;
    } catch (e) { }
  }
  return null;
}

const MELDESCHLUSS = "2025-12-21";
const VEROEFFENTLICHUNG = "2025-12-09";
const VORAUSSETZUNG = "2026-01-26";
const ANMELDECODE = "Dez9_2026!";
const ANMELDECODE_NOTWENDIG_BIS = "2025-12-16";
const [ANMELDECODE_NOTWENDIG_BIS_YEAR, ANMELDECODE_NOTWENDIG_BIS_MONTH, ANMELDECODE_NOTWENDIG_DAY] = ANMELDECODE_NOTWENDIG_BIS.split("-").map(Number)
const FORMATTED_ANMELDECODE_NOTWENDIG_BIS = new Date(ANMELDECODE_NOTWENDIG_BIS_YEAR, ANMELDECODE_NOTWENDIG_BIS_MONTH - 1, ANMELDECODE_NOTWENDIG_DAY).toLocaleDateString("de-DE", { day: "2-digit", month: "long" });
const ANMELDECODE_HINWEIS = `Anmeldecode Hinweistext: Kursteilnehmer erhalten am Ende eines Kurses den Anmeldecode für die Online-Anmeldung. Ab dem ${FORMATTED_ANMELDECODE_NOTWENDIG_BIS} ist auch eine Anmeldung ohne Code möglich.`;

const commands = [
  { cmd: "click", targets: ["xpath=//*[@id=\"cardAccSeminarDetailsAnmeldungTermine\"]/h4", "xpath=//ul/div[5]/h4", "css=#cardAccSeminarDetailsAnmeldungTermine > h4"] },
  { cmd: "click", targets: ["id=LehrgangDetailsMeldeschlussDatum", "name=meldeschlussDatum", "xpath=//*[@id=\"LehrgangDetailsMeldeschlussDatum\"]", "xpath=//input[@id='LehrgangDetailsMeldeschlussDatum']", "css=#LehrgangDetailsMeldeschlussDatum"] },
  { cmd: "type", value: MELDESCHLUSS, targets: ["id=LehrgangDetailsMeldeschlussDatum", "name=meldeschlussDatum", "xpath=//*[@id=\"LehrgangDetailsMeldeschlussDatum\"]", "css=#LehrgangDetailsMeldeschlussDatum"] },
  { cmd: "click", targets: ["id=LehrgangDetailsVeroeffentlichungDatum", "name=veroeffentlichungDatum", "xpath=//*[@id=\"LehrgangDetailsVeroeffentlichungDatum\"]", "css=#LehrgangDetailsVeroeffentlichungDatum"] },
  { cmd: "type", value: VEROEFFENTLICHUNG, targets: ["id=LehrgangDetailsVeroeffentlichungDatum", "name=veroeffentlichungDatum", "xpath=//*[@id=\"LehrgangDetailsVeroeffentlichungDatum\"]", "css=#LehrgangDetailsVeroeffentlichungDatum"] },
  { cmd: "click", targets: ["xpath=//*[@id=\"rowDiv-LehrgangDetailsMeldeschlussDatum\"]/div/label", "css=#rowDiv-LehrgangDetailsMeldeschlussDatum > div.col-sm-3 > label"] },
  { cmd: "click", targets: ["xpath=//*[@id=\"collapseAccSeminarDetailsAnmeldungTermine\"]/div/h4", "css=#collapseAccSeminarDetailsAnmeldungTermine > div > h4:nth-child(1)"] },
  { cmd: "click", targets: ["xpath=//*[@id=\"cardAccSeminarDetailsAnmeldungTermine\"]/h4", "css=#cardAccSeminarDetailsAnmeldungTermine > h4"] },
  { cmd: "click", targets: ["xpath=//*[@id=\"cardAccSeminarDetailsVoraussetzungZuErbringen\"]/h4", "css=#cardAccSeminarDetailsVoraussetzungZuErbringen > h4"] },
  { cmd: "click", targets: ["id=vorraussetzungVorlagedatum", "name=vorraussetzungVorlagedatum", "xpath=//*[@id=\"vorraussetzungVorlagedatum\"]", "css=#vorraussetzungVorlagedatum"] },
  { cmd: "type", value: VORAUSSETZUNG, targets: ["id=vorraussetzungVorlagedatum", "name=vorraussetzungVorlagedatum", "xpath=//*[@id=\"vorraussetzungVorlagedatum\"]", "css=#vorraussetzungVorlagedatum"] },
  { cmd: "click", targets: ["xpath=//*[@id=\"rowDiv-vorraussetzungVorlagedatum\"]/div/label", "css=#rowDiv-vorraussetzungVorlagedatum > div.col-sm-3 > label"] },
  { cmd: "click", targets: ["xpath=//*[@id=\"cardAccSeminarDetailsVoraussetzungZuErbringen\"]/h4", "css=#cardAccSeminarDetailsVoraussetzungZuErbringen > h4"] },
  { cmd: "click", targets: ["xpath=//*[@id=\"cardAccSeminarDetailsAnmeldungDarstellung\"]/h4", "css=#cardAccSeminarDetailsAnmeldungDarstellung > h4"] },
  { cmd: "click", targets: ["id=anmeldecode", "name=anmeldecode", "xpath=//*[@id=\"anmeldecode\"]", "css=#anmeldecode"] },
  { cmd: "type", value: ANMELDECODE, targets: ["id=anmeldecode", "name=anmeldecode", "xpath=//*[@id=\"anmeldecode\"]", "css=#anmeldecode"] },
  { cmd: "click", targets: ["id=anmeldecodeHinweistext", "name=anmeldecodeHinweistext", "xpath=//*[@id=\"anmeldecodeHinweistext\"]", "css=#anmeldecodeHinweistext"] },
  { cmd: "type", value: ANMELDECODE_HINWEIS, targets: ["id=anmeldecodeHinweistext", "name=anmeldecodeHinweistext", "xpath=//*[@id=\"anmeldecodeHinweistext\"]", "css=#anmeldecodeHinweistext"] },
  { cmd: "click", targets: ["id=anmeldecodeNotwendigBis", "name=anmeldecodeNotwendigBis", "xpath=//*[@id=\"anmeldecodeNotwendigBis\"]", "css=#anmeldecodeNotwendigBis"] },
  { cmd: "type", value: ANMELDECODE_NOTWENDIG_BIS, targets: ["id=anmeldecodeNotwendigBis", "name=anmeldecodeNotwendigBis", "xpath=//*[@id=\"anmeldecodeNotwendigBis\"]", "css=#anmeldecodeNotwendigBis"] },
  { cmd: "click", targets: ["xpath=//*[@id=\"rowDiv-anmeldecodeNotwendigBis\"]/div", "css=#rowDiv-anmeldecodeNotwendigBis > div.col-sm-3"] }
];

let delay = 200; // ms
let i = 0;

function runKursanpassungen() {
  if (i >= commands.length) return;
  const c = commands[i++];
  const el = findElement(c.targets);
  if (el) {
    if (c.cmd === "click") el.click();
    if (c.cmd === "type") {
      if (!(el instanceof HTMLInputElement) || !c.value) return;
      el.focus();
      el.value = c.value;
      el.dispatchEvent(new Event("input", { bubbles: true })
      );
    }
  }
  setTimeout(runKursanpassungen, delay);
}
