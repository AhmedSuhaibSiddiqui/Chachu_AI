import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, convertInchesToTwip, ShadingType, Table, TableRow, TableCell, WidthType } from "docx";
import { marked } from "marked";
import { saveAs } from "file-saver";

export async function exportToWord(markdown: string, title: string = "Document") {
  // Parse markdown into AST
  const tokens = marked.lexer(markdown);
  const children: any[] = [];

  // Theme colors
  const headingColor = "047857"; // Emerald-700
  
  // Helper to process inline formatting (bold, italic, code)
  const processInline = (text: string) => {
    // A simple regex approach to find **bold**, *italic*, `code`
    // For a robust solution we should use marked's inline lexer, but this works for basic styling
    const runs: TextRun[] = [];
    
    // We'll use a simplistic parser or just return plain text if it's too complex for this MVP.
    // Let's use marked's inlineLexer equivalent by parsing again or just use plain text
    // To keep it perfectly stable, we'll just handle plain text and maybe basic bold.
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
    
    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith('**') && part.endsWith('**')) {
        runs.push(new TextRun({ text: part.slice(2, -2), bold: true, font: "Times New Roman", size: 24 }));
      } else if (part.startsWith('*') && part.endsWith('*')) {
        runs.push(new TextRun({ text: part.slice(1, -1), italics: true, font: "Times New Roman", size: 24 }));
      } else if (part.startsWith('`') && part.endsWith('`')) {
        runs.push(new TextRun({ 
          text: part.slice(1, -1), 
          font: "Courier New", 
          size: 20,
          shading: { type: ShadingType.CLEAR, fill: "F3F4F6" } 
        }));
      } else {
        runs.push(new TextRun({ text: part, font: "Times New Roman", size: 24 }));
      }
    }
    return runs;
  };

  for (const token of tokens) {
    if (token.type === 'heading') {
      const level = [
        HeadingLevel.HEADING_1,
        HeadingLevel.HEADING_2,
        HeadingLevel.HEADING_3,
        HeadingLevel.HEADING_4,
        HeadingLevel.HEADING_5,
        HeadingLevel.HEADING_6,
      ][token.depth - 1] || HeadingLevel.HEADING_1;

      children.push(new Paragraph({
        text: token.text,
        heading: level,
        spacing: { before: 240, after: 120 },
      }));
    } 
    else if (token.type === 'paragraph') {
      children.push(new Paragraph({
        children: processInline(token.text),
        alignment: AlignmentType.JUSTIFIED,
        spacing: { line: 360, after: 200 }, // 1.5 line spacing (240 * 1.5 = 360)
      }));
    }
    else if (token.type === 'list') {
      for (const item of token.items) {
        children.push(new Paragraph({
          children: processInline(item.text),
          alignment: AlignmentType.JUSTIFIED,
          spacing: { line: 360, after: 120 },
          bullet: { level: 0 },
        }));
      }
    }
    else if (token.type === 'space') {
      // Ignore
    }
    else if (token.type === 'code') {
      children.push(new Paragraph({
        children: [
          new TextRun({
            text: token.text,
            font: "Courier New",
            size: 20,
          })
        ],
        spacing: { before: 120, after: 120, line: 240 },
        shading: {
          type: ShadingType.CLEAR,
          fill: "F3F4F6", // Light gray background
        },
      }));
    }
    else if (token.type === 'table') {
      const rows: TableRow[] = [];
      
      const headerCells = token.header.map((cell: any) => new TableCell({
        children: [new Paragraph({ children: processInline(cell.text), alignment: AlignmentType.CENTER })],
        shading: { fill: "E5E7EB", type: ShadingType.CLEAR },
        margins: { top: 100, bottom: 100, left: 100, right: 100 }
      }));
      rows.push(new TableRow({ children: headerCells }));

      for (const row of token.rows) {
        const bodyCells = row.map((cell: any) => new TableCell({
          children: [new Paragraph({ children: processInline(cell.text) })],
          margins: { top: 100, bottom: 100, left: 100, right: 100 }
        }));
        rows.push(new TableRow({ children: bodyCells }));
      }

      children.push(new Table({
        rows: rows,
        width: { size: 100, type: WidthType.PERCENTAGE },
      }));
      children.push(new Paragraph({ text: "", spacing: { after: 200 } }));
    }
  }

  // Create document
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: "Times New Roman",
            size: 24, // 12pt (24 half-points)
            color: "000000",
          },
          paragraph: {
            spacing: { line: 360 }, // 1.5 spacing
          }
        },
      },
      paragraphStyles: [
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: "Times New Roman", size: 36, bold: true, color: headingColor },
          paragraph: { spacing: { before: 240, after: 120 } },
        },
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: "Times New Roman", size: 32, bold: true, color: headingColor },
          paragraph: { spacing: { before: 240, after: 120 } },
        },
        {
          id: "Heading3",
          name: "Heading 3",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: "Times New Roman", size: 28, bold: true, color: headingColor },
          paragraph: { spacing: { before: 240, after: 120 } },
        }
      ]
    },
    sections: [{
      properties: {
        page: {
          margin: {
            top: convertInchesToTwip(1),
            right: convertInchesToTwip(1),
            bottom: convertInchesToTwip(1),
            left: convertInchesToTwip(1),
          },
        },
      },
      children: children,
    }],
  });

  // Export and Save
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${title}.docx`);
}
