import { strToU8, zipSync } from "fflate";

const ns = "http://schemas.openxmlformats.org";
const hojas = `${ns}/spreadsheetml/2006/main`;
const relaciones = `${ns}/officeDocument/2006/relationships`;

function textoXml(texto: string): string {
  // XML 1.0 excludes control characters and invalid Unicode code points.
  return Array.from(texto)
    .filter((caracter) => {
      const punto = caracter.codePointAt(0)!;
      return punto === 9 || punto === 10 || punto === 13 ||
        (punto >= 32 && punto <= 0xd7ff) || (punto >= 0xe000 && punto <= 0xfffd) || punto >= 0x10000;
    })
    .join("")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function crearReporteAsistencia(filas: readonly string[][]): Uint8Array<ArrayBuffer> {
  const celdas = [["Nombre completo", "Folio", "Tipo", "Teléfono", "Asesor", "Grupo", "Asistió", "Primer ingreso"] , ...filas]
    .map((fila, indice) => `<row r="${indice + 1}">${fila.map((valor, columna) =>
      `<c r="${"ABCDEFGH"[columna]}${indice + 1}" t="inlineStr"><is><t xml:space="preserve">${textoXml(valor)}</t></is></c>`,
    ).join("")}</row>`).join("");

  const archivos = {
    "[Content_Types].xml": `<Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
    "_rels/.rels": `<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${relaciones}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `<workbook xmlns="${hojas}" xmlns:r="${relaciones}"><sheets><sheet name="Participantes" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": `<Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${relaciones}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    "xl/worksheets/sheet1.xml": `<worksheet xmlns="${hojas}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="45" customWidth="1"/><col min="2" max="2" width="42" customWidth="1"/><col min="3" max="8" width="24" customWidth="1"/></cols><sheetData>${celdas}</sheetData><autoFilter ref="A1:H${filas.length + 1}"/></worksheet>`,
  };

  const zip = zipSync(Object.fromEntries(
    Object.entries(archivos).map(([nombre, xml]) => [nombre, strToU8(xml)]),
  ));
  return new Uint8Array(zip);
}

export function descargarReporteAsistencia(filas: readonly string[][]) {
  const archivo = new Blob([crearReporteAsistencia(filas)], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(archivo);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "emitidos-y-asistencia.xlsx";
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
