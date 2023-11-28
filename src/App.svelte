<script lang="ts">
  import * as XLSX from "xlsx";
  import { parse, stringify } from "csv/browser/esm/sync";
  import { downloadFile } from "./lib/utils";

  interface Seminar {
    uid: string;
    id: string;
    titel: string;
    lehrgang_nr: string;
  }

  let open = $state(false);
  let seminare: Seminar[] = $state([]);
  let filter = $state("BAV2023K3");
  let dlrg_tamper_modal: HTMLDialogElement;

  async function openModal() {
    open = true;
    if (seminare.length > 0) return;
    const csrf = (
      document.querySelector('input[name="csrf"]') as HTMLInputElement
    )?.value;
    if (!csrf) return;

    const res = await fetch(
      `https://dlrg.net/apps/seminar?page=restAdminUebersicht&action=seminarAdminList&csrf=${csrf}&planungUebersichtFilterJahr=2023&planungUebersichtFilterVergangene=0`,
      {
        headers: {
          "x-requested-with": "XMLHttpRequest",
        },
      }
    );

    try {
      seminare = ((await res.json()) as Seminar[])
        .filter((el) => el.lehrgang_nr.includes("BAV2023K3"))
        .sort((a, b) => +a.id - +b.id);
    } catch (e) {
      console.log(e);
    }
  }

  async function fetchTeilnehmerliste(
    seminar: Seminar,
    warteliste: boolean = false,
    absagen: boolean = false,
    zusagen: boolean = false
  ) {
    const body = new URLSearchParams();
    body.append("dokumentListeTyp", "xls");
    body.append("dokumentListeRolleList[]", "1");
    if (zusagen) body.append("dokumentListeStatusList[]", "0");
    if (absagen) body.append("dokumentListeStatusList[]", "3");
    if (warteliste) body.append("dokumentListeStatusList[]", "4");
    body.append("dokumentListeTnstatusBestaetigtDurchTeilnehmer", "");
    body.append("dokumentListeTnstatusBestaetigtDurchVerwalter", "");
    body.append("dokumentListeTnstatusBestaetigtDurchGliederung", "");
    body.append("dokumentListeTnstatusBezahlt", "");
    body.append("dokumentListeTnstatusTeilgenommen", "");
    body.append("dokumentListeTnstatusBestanden", "");
    body.append("dokumentListeSortierung", "name");

    const res = await fetch(
      `/apps/seminar?page=loadDokumente&format=pdf&edvnummer=1404003&id=${seminar.id}&noheader=1`,
      {
        body,
        method: "POST",
        headers: {
          accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
          "content-type": "application/x-www-form-urlencoded",
        },
      }
    );

    try {
      const blob = await res.arrayBuffer();
      const workbook = XLSX.read(blob, { type: "buffer" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // Parse the worksheet data
      const parsedData = XLSX.utils.sheet_to_csv(worksheet);

      let parsedCSV: Record<string, string>[] = parse(parsedData, {
        columns: true,
        skip_empty_lines: true,
      });

      parsedCSV = parsedCSV.map((row, index) => {
        // add missing columns
        if (!row["Helferkind?"]) {
          row["Helferkind?"] = "";
        }
        if (!row["Bemerkung"]) {
          row["Bemerkung"] = "";
        }
        row["Kurs 3 2023"] = seminar.lehrgang_nr.replace("BAV2023K3-", "");
        row["Plätze"] = "" + (index + 1);

        const colMapping = [
          [
            "Haben Sie schonmal versucht Ihr Kind bei der DLRG OG Bietigheim-Bissingen zum Schwimmkurs anzumelden und eine Absage bekommen?",
            "Absage?",
          ],
          [
            "Ist Ihr Kind Mitglied in der DLRG OG Bietigheim-Bissingen?",
            "Mitglied?",
          ],
          [
            "Kommt für Sie auch eine alternative Uhrzeit infrage und wenn ja, welche?",
            "Alternative Uhrzeit",
          ],
          [
            'Sind auch Geschwisterkinder auf die Warteliste "angemeldet"?',
            "Geschwisterkinder?",
          ],
          [
            "Welchen Schwimmkurs hat Ihr Kind schon bei der DLRG OG Bi-Bi belegt?",
            "Kurs bei DLRG OG Bi-Bi",
          ],
        ];

        // change property names
        colMapping.forEach(([oldName, newName]) => {
          row[newName] = row[oldName];
          delete row[oldName];
        });

        // row mapping
        row["Geschlecht"] = row["Geschlecht"] === "weiblich" ? "W" : "M";

        // shorten kursname
        const kursMap = new Map([
          ["Seepferdchen Übung", "SeeÜ"],
          ["Anfänger Schwimmkurs", "SK"],
          ["Anfängerschwimmkurs", "SK"],
          ["Schwimmkurs in den Pfingst- oder Sommerferien ", "Ferien"],
          ["Vorbereitung Juniorretter", "Vorb. JR"],
          ["noch keinen", "-"],
        ]);

        row["Kurs bei DLRG OG Bi-Bi"] =
          kursMap.get(row["Kurs bei DLRG OG Bi-Bi"]) ||
          row["Kurs bei DLRG OG Bi-Bi"];
        row["Wenn ja: Für welchen Kurs?"] =
          kursMap.get(row["Wenn ja: Für welchen Kurs?"]) ||
          row["Wenn ja: Für welchen Kurs?"];

        const ortMapping = new Map([
          ["74321, Bietigheim-Bissingen".toLocaleLowerCase(), "Bietigheim"],
          ["Bietigheim - Bissingen".toLocaleLowerCase(), "Bietigheim"],
          ["Bietigheim Bissingen".toLocaleLowerCase(), "Bietigheim"],
          ["Bietigheim -Bissingen".toLocaleLowerCase(), "Bietigheim"],
          ["Bietigheim-bissingen".toLocaleLowerCase(), "Bietigheim"],
          ["Bietigheim-Bissingen".toLocaleLowerCase(), "Bietigheim"],
          ["Ludwigsburg (Württemberg)".toLocaleLowerCase(), "Ludwigsburg"],
          ["Sachsenheim (Württemberg)".toLocaleLowerCase(), "Sachsenheim"],
          ["Steinheim an der Murr".toLocaleLowerCase(), "Steinheim"],
          ["Steinheim an Murr".toLocaleLowerCase(), "Steinheim"],
          ["Vaihingen an der Enz".toLocaleLowerCase(), "Vaihingen Enz"],
          ["Walheim (Württemberg)".toLocaleLowerCase(), "Walheim"],
        ]);

        row.Ort = ortMapping.get(row.Ort.trim().toLowerCase()) || row.Ort;

        // delete unused columns
        delete row["Nr"];
        delete row["Anm-Dat"];
        delete row["BeitragHelferkind"];
        delete row["Best durch Verw"];
        delete row["Best durch Tn"];
        delete row["EDV-Nr"];
        delete row["Gliederung"];
        delete row["Kostenübernahme"];
        delete row["Rolle"];
        delete row["bezahlt"];
        delete row["Zahlungsart"];
        delete row["Status"];
        delete row["Beitrag12 Termine (Mitglied und Nichtmitglied)"];

        return {
          "Kurs 3 2023": row["Kurs 3 2023"],
          Plätze: row["Plätze"],
          Helferkind: row["Helferkind?"],
          Vorname: row["Vorname"].trim(),
          Nachname: row["Nachname"].trim(),
          Geschlecht: row.Geschlecht,
          "Alter in J": row["Alter in J"],
          Ort: row.Ort,
          "Kurs bei DLRG OG Bi-Bi": row["Kurs bei DLRG OG Bi-Bi"],
          Mitglied: row["Mitglied?"],
          Geschwisterkinder: row["Geschwisterkinder?"],
          "Alternative Uhrzeit": row["Alternative Uhrzeit"],
          Absage: row["Absage?"],
          "Wenn ja: Wie oft?": row["Wenn ja: Wie oft?"],
          "Wenn ja: Für welchen Kurs?": row["Wenn ja: Für welchen Kurs?"],
          Bemerkung: row["Bemerkung"].trim(),
          "Geb.Dat": row["Geb.Dat"],
          Straße: row["Strasse"],
          PLZ: row["Plz"],
          "E-Mail": row["E-Mail"],
          "Tel (mobil)": row["Tel (mobil)"],
          "Tel (priv)": row["Tel (priv)"],
          "Tel (Notfall)": row["Tel (Notfall)"],
        };
      });

      return parsedCSV;
    } catch (e) {
      console.error(e);
      console.error(res);
      return [];
    }
  }

  async function downloadAll() {
    const alleListen =
      (await Promise.all(
        seminare.map((seminar) =>
          fetchTeilnehmerliste(seminar, true, true, true)
        )
      )) || [];
    const addedPadding = alleListen
      .map((teilnehmerliste, index) => {
        if (index === alleListen.length - 1) return teilnehmerliste;

        teilnehmerliste.push({});
        teilnehmerliste.push({});
        return teilnehmerliste;
      })
      .flat();

    const csv = stringify(addedPadding, { header: true });
    const blob = new Blob([csv]);
    downloadFile(blob, "all.csv");
  }
</script>

<div class="dlrg-tamper">
  <button class="d-btn" onclick={openModal}>Open</button>

  <dialog class="d-modal" class:d-modal-open={open} bind:this={dlrg_tamper_modal}>
    <div class="d-modal-box d-relative">
      {#if seminare.length === 0}<span
          class="d-loading d-loading-infinity d-loading-lg"
        ></span>
      {:else}
        <button class="d-btn" on:click={downloadAll}>Gesamtliste laden</button>
        <!-- <SimpleGrid cols={2}>
        {#each seminare as seminar}
          <div>
            {seminar.titel} ({seminar.lehrgang_nr.replace("BAV2023K3-", "")})
          </div>
          <Button on:click={() => downloadSeminar(seminar)}>Download</Button>
        {/each}
      </SimpleGrid> -->
      {/if}
      <div class="d-modal-action d-absolute d-top-10 d-right-10">
        <form method="dialog">
          <!-- if there is a button in form, it will close the modal -->
          <button class="d-btn">x</button>
        </form>
      </div>
    </div>
  </dialog>
</div>
