import fs from 'fs';
import path from 'path';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

export interface DocxCatalogItem {
  id?: number | string;
  sku?: string;
  name: string;
  quantity: number;
  unitPriceTtc: number;
}

export interface DocxCustomItem {
  name: string;
  quantity: number;
  notes?: string;
}

export interface DevisDocxInput {
  docNumber: string;
  issueDate?: string;
  clientName: string;
  clientEmail?: string;
  clientPhone: string;
  clientCompany?: string;
  clientIce?: string;
  clientCity?: string;
  notes?: string;
  catalogItems: DocxCatalogItem[];
  customItems: DocxCustomItem[];
}

const BLACK_BORDER = {
  top: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  bottom: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  left: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
  right: { style: BorderStyle.SINGLE, size: 6, color: '000000' },
};

const NO_BORDER = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

function formatNum(val: number): string {
  return val.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDateShort(isoDate?: string): { dateShort: string; refDefault: string } {
  const iso = isoDate || new Date().toISOString().slice(0, 10);
  const [yyyy, mm, dd] = iso.split('-');
  return {
    dateShort: `${dd}/${mm}/${yyyy.slice(-2)}`,
    refDefault: `DEMANDE CLIENT ${dd}/${mm}`,
  };
}

function tryReadLogo(): Buffer | null {
  try {
    const logoPath = path.join(process.cwd(), 'public', 'images', 'verdanove-header-logo.png');
    if (fs.existsSync(logoPath)) {
      return fs.readFileSync(logoPath);
    }
  } catch {
    // fallback to text brand header
  }
  return null;
}

/**
 * Generates an editable native Microsoft Word (.docx) replica of the official
 * VERDANOVE SARL Devis template so the admin can fill prices for custom items,
 * stamp/confirm, and return it to the client.
 */
export async function buildDevisDocxBuffer(input: DevisDocxInput): Promise<Buffer> {
  const { dateShort, refDefault } = formatDateShort(input.issueDate);
  const clientDisplay = [input.clientCompany, input.clientName].filter(Boolean).join(' - ') || 'Client';
  const hasCatalog = input.catalogItems.length > 0;
  const hasCustom = input.customItems.length > 0;

  const subtotalTtc = input.catalogItems.reduce((s, it) => s + it.unitPriceTtc * it.quantity, 0);
  const subtotalHt = subtotalTtc / 1.2;
  const totalTva = subtotalTtc - subtotalHt;

  const logoBuf = tryReadLogo();
  const headerChildren: Paragraph[] = [];

  if (logoBuf) {
    headerChildren.push(
      new Paragraph({
        spacing: { after: 160 },
        children: [
          new ImageRun({
            data: logoBuf,
            type: 'png',
            transformation: { width: 220, height: 55 },
          }),
        ],
      })
    );
  } else {
    headerChildren.push(
      new Paragraph({
        spacing: { after: 160 },
        children: [
          new TextRun({ text: 'VERDANOVE', bold: true, size: 36, font: 'Arial', color: '111827' }),
          new TextRun({ text: '  •  GearShop.ma', bold: true, size: 22, font: 'Arial', color: 'B91C1C' }),
        ],
      })
    );
  }

  // Row 1: DEVIS (À CONFIRMER) on left, client + ICE on right
  const titleClientTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: NO_BORDER,
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: 'DEVIS  ', bold: true, size: 38, font: 'Times New Roman' }),
                  new TextRun({
                    text: '(À CONFIRMER)',
                    bold: true,
                    size: 20,
                    font: 'Arial',
                    color: 'B91C1C',
                  }),
                ],
              }),
            ],
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: NO_BORDER,
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `client : ${clientDisplay}`,
                    size: 28,
                    font: 'Times New Roman',
                  }),
                ],
              }),
              ...(input.clientIce
                ? [
                    new Paragraph({
                      alignment: AlignmentType.RIGHT,
                      children: [
                        new TextRun({
                          text: `ICE : ${input.clientIce}`,
                          size: 20,
                          font: 'Arial',
                          color: '4B5563',
                        }),
                      ],
                    }),
                  ]
                : []),
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: `Tél : ${input.clientPhone}${input.clientEmail ? `  |  ${input.clientEmail}` : ''}`,
                    size: 18,
                    font: 'Arial',
                    color: '4B5563',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  // Table 1: NUMERO | DATE | REFERENCE
  const metaTable = new Table({
    width: { size: 60, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 28, type: WidthType.PERCENTAGE },
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'NUMERO', bold: true, size: 20, font: 'Arial' })] })],
          }),
          new TableCell({
            width: { size: 26, type: WidthType.PERCENTAGE },
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'DATE', bold: true, size: 20, font: 'Arial' })] })],
          }),
          new TableCell({
            width: { size: 46, type: WidthType.PERCENTAGE },
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'REFERENCE', bold: true, size: 20, font: 'Arial' })] })],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: input.docNumber, size: 20, font: 'Arial' })] })],
          }),
          new TableCell({
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: dateShort, size: 20, font: 'Arial' })] })],
          }),
          new TableCell({
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: refDefault, size: 20, font: 'Arial' })] })],
          }),
        ],
      }),
    ],
  });

  // Table 2: Désignation | Qté | Montant HT
  const itemRows: TableRow[] = [
    new TableRow({
      children: [
        new TableCell({
          width: { size: 68, type: WidthType.PERCENTAGE },
          borders: BLACK_BORDER,
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Désignation', bold: true, size: 20, font: 'Arial' })] })],
        }),
        new TableCell({
          width: { size: 12, type: WidthType.PERCENTAGE },
          borders: BLACK_BORDER,
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Qté', bold: true, size: 20, font: 'Arial' })] })],
        }),
        new TableCell({
          width: { size: 20, type: WidthType.PERCENTAGE },
          borders: BLACK_BORDER,
          children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Montant HT', bold: true, size: 20, font: 'Arial' })] })],
        }),
      ],
    }),
  ];

  for (const it of input.catalogItems) {
    const lineHt = (it.unitPriceTtc / 1.2) * it.quantity;
    itemRows.push(
      new TableRow({
        children: [
          new TableCell({
            borders: BLACK_BORDER,
            children: [new Paragraph({ children: [new TextRun({ text: it.name, size: 20, font: 'Arial' })] })],
          }),
          new TableCell({
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: String(it.quantity), size: 20, font: 'Arial' })] })],
          }),
          new TableCell({
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${formatNum(lineHt)} DH`, size: 20, font: 'Arial' })] })],
          }),
        ],
      })
    );
  }

  for (const c of input.customItems) {
    const descRuns: TextRun[] = [
      new TextRun({ text: `${c.name}  `, bold: true, size: 20, font: 'Arial' }),
      new TextRun({ text: '[SUR DEMANDE]', bold: true, size: 17, font: 'Arial', color: 'B45309' }),
    ];
    const cellParas: Paragraph[] = [new Paragraph({ children: descRuns })];
    if (c.notes) {
      cellParas.push(
        new Paragraph({
          children: [
            new TextRun({ text: `Notes : ${c.notes}`, italics: true, size: 17, font: 'Arial', color: '6B7280' }),
          ],
        })
      );
    }
    itemRows.push(
      new TableRow({
        children: [
          new TableCell({
            borders: BLACK_BORDER,
            shading: { type: ShadingType.CLEAR, fill: 'FFFBEB' },
            children: cellParas,
          }),
          new TableCell({
            borders: BLACK_BORDER,
            shading: { type: ShadingType.CLEAR, fill: 'FFFBEB' },
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: String(c.quantity), bold: true, size: 20, font: 'Arial' })] })],
          }),
          new TableCell({
            borders: BLACK_BORDER,
            shading: { type: ShadingType.CLEAR, fill: 'FFFBEB' },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: 'Sur demande (À confirmer)', bold: true, size: 17, font: 'Arial', color: 'B45309' }),
                ],
              }),
            ],
          }),
        ],
      })
    );
  }

  const itemsTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: itemRows,
  });

  // Table 3: Total HT | Total TVA (20%) | Total TTC
  const totalsTable = new Table({
    width: { size: 65, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 33, type: WidthType.PERCENTAGE },
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Total Hors Taxes (HT)', bold: true, size: 18, font: 'Arial' })] })],
          }),
          new TableCell({
            width: { size: 28, type: WidthType.PERCENTAGE },
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Total TVA (20%)', bold: true, size: 18, font: 'Arial' })] })],
          }),
          new TableCell({
            width: { size: 39, type: WidthType.PERCENTAGE },
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Total TTC', bold: true, size: 18, font: 'Arial' })] })],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: hasCatalog ? `${formatNum(subtotalHt)} DH` : 'Sur demande', bold: true, size: 20, font: 'Arial' })] })],
          }),
          new TableCell({
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: hasCatalog ? `${formatNum(totalTva)} DH` : 'Sur demande', bold: true, size: 20, font: 'Arial' })] })],
          }),
          new TableCell({
            borders: BLACK_BORDER,
            children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: hasCatalog ? `${formatNum(subtotalTtc)} DH` : 'Sur demande', bold: true, size: 20, font: 'Arial' })] })],
          }),
        ],
      }),
    ],
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 720, bottom: 720, left: 820, right: 820 },
          },
        },
        children: [
          ...headerChildren,
          titleClientTable,
          new Paragraph({ spacing: { before: 160, after: 120 } }),
          metaTable,
          new Paragraph({ spacing: { before: 200, after: 120 } }),
          itemsTable,
          new Paragraph({
            spacing: { before: 220, after: 140 },
            children: [
              new TextRun({
                text: "« Validité de l'offre : 30 jours »",
                bold: true,
                size: 20,
                font: 'Times New Roman',
              }),
            ],
          }),
          totalsTable,
          ...(hasCustom
            ? [
                new Paragraph({
                  spacing: { before: 120, after: 120 },
                  children: [
                    new TextRun({
                      text: "+ Articles sur demande (Tarif à confirmer par l'équipe VERDANOVE / GearShop)",
                      bold: true,
                      size: 18,
                      font: 'Arial',
                      color: 'B45309',
                    }),
                  ],
                }),
              ]
            : []),
          ...(input.notes
            ? [
                new Paragraph({
                  spacing: { before: 140, after: 120 },
                  children: [
                    new TextRun({ text: 'Notes client : ', bold: true, size: 19, font: 'Arial' }),
                    new TextRun({ text: input.notes, size: 19, font: 'Arial' }),
                  ],
                }),
              ]
            : []),
          new Paragraph({
            spacing: { before: 260, after: 80 },
            alignment: AlignmentType.RIGHT,
            children: [
              new TextRun({
                text: 'Cachet et Signature (VERDANOVE) :',
                bold: true,
                size: 21,
                font: 'Times New Roman',
              }),
            ],
          }),
          new Paragraph({ spacing: { before: 420 } }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            border: { top: { style: BorderStyle.SINGLE, size: 4, color: 'D1D5DB' } },
            spacing: { before: 240 },
            children: [
              new TextRun({ text: 'VERDANOVE\n', size: 18, font: 'Times New Roman', color: '666666' }),
              new TextRun({
                text: '174 BD ZERKTOUNI ET MOUSA BNOU NOUSSAIR CASABLANCA',
                break: 1,
                size: 18,
                font: 'Times New Roman',
                color: '666666',
              }),
              new TextRun({
                text: 'ICE: 003746027000044 IF: 66987636 / RC: 680157',
                break: 1,
                size: 18,
                font: 'Times New Roman',
                color: '666666',
              }),
              new TextRun({
                text: 'Email : Verdanove@gmail.com   Tél : +212 661150961',
                break: 1,
                size: 18,
                font: 'Times New Roman',
                color: '666666',
              }),
            ],
          }),
        ],
      },
    ],
  });

  return Packer.toBuffer(doc);
}
