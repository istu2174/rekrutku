// Renders a fictional CV as a one-page PDF (Helvetica, WinAnsi: keep text ASCII-ish).
import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import type { DemoCv } from "./demo-data";

function wrap(text: string, font: PDFFont, size: number, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export async function cvPdf(cv: DemoCv): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const left = 56;
  const width = 595 - left * 2;
  let y = 790;
  const text = (s: string, size = 10.5, font = regular, indent = 0) => {
    for (const l of wrap(s, font, size, width - indent)) {
      page.drawText(l, { x: left + indent, y, size, font, color: rgb(0.1, 0.1, 0.15) });
      y -= size + 4;
    }
  };
  const heading = (s: string) => {
    y -= 8;
    text(s.toUpperCase(), 10, bold);
    y -= 2;
  };

  text(cv.name, 20, bold);
  text(cv.headline, 12);
  text(`${cv.email}  |  ${cv.phone}  |  ${cv.city}`, 9.5);
  heading("Ringkasan");
  text(cv.summary);
  heading("Pengalaman");
  for (const e of cv.experience) {
    text(`${e.role} - ${e.place}`, 10.5, bold);
    text(e.period, 9.5);
    for (const p of e.points) text(`- ${p}`, 10.5, regular, 10);
    y -= 4;
  }
  heading("Pendidikan");
  for (const ed of cv.education) text(ed);
  heading("Keahlian");
  text(cv.skills.join(", "));
  return doc.save();
}
