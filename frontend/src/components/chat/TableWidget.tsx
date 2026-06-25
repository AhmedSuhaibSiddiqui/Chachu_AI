import React, { useRef, useState } from 'react';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

interface TableWidgetProps {
  children: React.ReactNode;
}

export default function TableWidget({ children }: TableWidgetProps) {
  const tableRef = useRef<HTMLTableElement>(null);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (!tableRef.current) return;
    setExporting(true);
    
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Data Export');
      
      const table = tableRef.current;
      const rows = Array.from(table.querySelectorAll('tr'));
      
      rows.forEach((row, rowIndex) => {
        const cells = Array.from(row.querySelectorAll('th, td'));
        const rowData = cells.map(cell => cell.textContent?.trim() || '');
        
        const excelRow = worksheet.addRow(rowData);
        
        // Apply styling
        cells.forEach((cell, cellIndex) => {
          const isHeader = cell.tagName.toLowerCase() === 'th';
          const excelCell = excelRow.getCell(cellIndex + 1);
          
          // Font
          excelCell.font = {
            name: 'Inter',
            color: { argb: 'FFFFFFFF' },
            bold: isHeader,
            size: isHeader ? 12 : 11
          };
          
          // Fill
          excelCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: isHeader ? 'FF18181A' : (rowIndex % 2 === 0 ? 'FF27272A' : 'FF202022') }
          };
          
          // Borders (Accent color: #10B981)
          excelCell.border = {
            top: { style: 'thin', color: { argb: 'FF10B981' } },
            left: { style: 'thin', color: { argb: 'FF10B981' } },
            bottom: { style: 'thin', color: { argb: 'FF10B981' } },
            right: { style: 'thin', color: { argb: 'FF10B981' } }
          };
          
          // Alignment
          excelCell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
        });
      });
      
      // Auto-fit columns
      worksheet.columns.forEach(column => {
        let maxLength = 0;
        column.eachCell?.({ includeEmpty: true }, cell => {
          const columnLength = cell.value ? cell.value.toString().length : 10;
          if (columnLength > maxLength) maxLength = columnLength;
        });
        column.width = Math.min(Math.max(maxLength + 2, 15), 50);
      });
      
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, `AI_Data_Export_${new Date().getTime()}.xlsx`);
      toast.success('Excel exported successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export Excel');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="my-6 w-full relative group">
      <div className="absolute -top-3 right-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex justify-end">
        <button type="button"
          onClick={handleExport}
          disabled={exporting}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--surface)] border border-[var(--border)] shadow-md text-white/80 hover:text-white transition-colors text-[11px] font-medium tracking-wide disabled:opacity-50 hover:bg-[var(--accent-glow)] hover:border-[var(--border-accent)]"
        >
          {exporting ? (
            <div className="w-3.5 h-3.5 border-2 border-t-transparent border-white/50 rounded-full animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          {exporting ? 'Exporting...' : 'Export Excel'}
        </button>
      </div>
      
      <div className="w-full overflow-x-auto rounded-xl border border-white/10 bg-black/20 shadow-sm relative mt-2">
        <table ref={tableRef} className="w-full text-left text-[14px] border-collapse min-w-[400px]">
          {children}
        </table>
      </div>
    </div>
  );
}
