import {
  Document, Packer, Paragraph, TextRun,
  HeadingLevel, Table, TableRow, TableCell,
  WidthType, AlignmentType, BorderStyle,
} from "docx";

interface TableData {
  headers: string[];
  rows: string[][];
}

type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading1"; text: string }
  | { type: "heading2"; text: string }
  | { type: "heading3"; text: string }
  | { type: "table"; table: TableData }
  | { type: "hr" }
  | { type: "list"; items: string[]; ordered: boolean };

function decodeHtmlEntities(text: string): string {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = text;
  return textarea.value;
}

function parseTable(el: HTMLTableElement): TableData {
  const headers: string[] = [];
  const rows: string[][] = [];
  const trs = el.querySelectorAll("tr");
  let first = true;
  for (const tr of trs) {
    const cells: string[] = [];
    const cellEls = tr.querySelectorAll("td, th");
    for (const cell of cellEls) {
      cells.push(decodeHtmlEntities(cell.innerHTML.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()));
    }
    if (first && el.querySelector("th")) {
      headers.push(...cells);
      first = false;
    } else {
      if (headers.length === 0) {
        if (first) { headers.push(...cells); first = false; continue; }
      }
      rows.push(cells);
    }
  }
  return { headers, rows };
}

function parseContent(html: string): ContentBlock[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const blocks: ContentBlock[] = [];

  for (const node of doc.body.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (text) blocks.push({ type: "paragraph", text });
      continue;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) continue;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    switch (tag) {
      case "p": {
        const text = el.textContent?.trim();
        if (text) blocks.push({ type: "paragraph", text: decodeHtmlEntities(text) });
        break;
      }
      case "h1":
      case "h2":
      case "h3": {
        const text = el.textContent?.trim();
        if (!text) break;
        const map: Record<string, "heading1" | "heading2" | "heading3"> = { h1: "heading1", h2: "heading2", h3: "heading3" };
        blocks.push({ type: map[tag], text: decodeHtmlEntities(text) });
        break;
      }
      case "table":
        blocks.push({ type: "table", table: parseTable(el as HTMLTableElement) });
        break;
      case "hr":
        blocks.push({ type: "hr" });
        break;
      case "ul":
      case "ol": {
        const items: string[] = [];
        for (const li of el.querySelectorAll("li")) {
          const text = li.textContent?.trim();
          if (text) items.push(decodeHtmlEntities(text));
        }
        blocks.push({ type: "list", items, ordered: tag === "ol" });
        break;
      }
      case "blockquote":
      case "pre": {
        const text = el.textContent?.trim();
        if (text) blocks.push({ type: "paragraph", text: decodeHtmlEntities(text) });
        break;
      }
    }
  }
  return blocks;
}

async function exportToPDF(title: string, content: string): Promise<void> {
  // Use the browser print dialog for PDF export
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;
  printWindow.document.write(`
    <!DOCTYPE html><html><head>
    <title>${title || "Document"}</title>
    <style>body{font-family:Georgia,serif;max-width:750px;margin:40px auto;line-height:1.6;color:#111}h1,h2,h3{margin-top:1.5em}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px 10px}@media print{body{margin:0}}</style>
    </head><body>${content}</body></html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => { printWindow.print(); printWindow.close(); }, 300);
}

function buildDocxBlocks(blocks: ContentBlock[]): Paragraph[] {
  const children: Paragraph[] = [];
  for (const block of blocks) {
    switch (block.type) {
      case "heading1":
        children.push(new Paragraph({ text: block.text, heading: HeadingLevel.HEADING_1 }));
        break;
      case "heading2":
        children.push(new Paragraph({ text: block.text, heading: HeadingLevel.HEADING_2 }));
        break;
      case "heading3":
        children.push(new Paragraph({ text: block.text, heading: HeadingLevel.HEADING_3 }));
        break;
      case "paragraph":
        children.push(new Paragraph({ children: [new TextRun({ text: block.text, size: 24 })] }));
        break;
      case "hr":
        children.push(new Paragraph({ border: { bottom: { color: "auto", space: 1, style: BorderStyle.SINGLE, size: 6 } } }));
        break;
      case "table":
        children.push(new Paragraph({
          children: [new TextRun({ text: `[Table: ${block.table.headers.join(", ")}]` })],
        }));
        break;
      case "list":
        for (let i = 0; i < block.items.length; i++) {
          const prefix = block.ordered ? `${i + 1}. ` : "• ";
          children.push(new Paragraph({ children: [new TextRun({ text: prefix + block.items[i] })] }));
        }
        break;
    }
  }
  return children;
}

async function exportToDOCX(title: string, content: string): Promise<void> {
  const blocks = parseContent(content);
  const docChildren = [
    new Paragraph({ text: title || "Untitled Document", heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: "" }),
    ...buildDocxBlocks(blocks),
  ];
  const doc = new Document({
    sections: [{ properties: {}, children: docChildren }],
    creator: "Whimsical Writer",
    title: title,
  });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(title || "document").replace(/[^a-z0-9]/gi, "_")}.docx`;
  a.click();
  URL.revokeObjectURL(url);
}

export { exportToPDF, exportToDOCX };
