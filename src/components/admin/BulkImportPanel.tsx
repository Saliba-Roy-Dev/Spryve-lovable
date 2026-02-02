import React, { useState, useCallback } from 'react';
import ExcelJS from 'exceljs';
import Papa from 'papaparse';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Upload, Download, AlertCircle, CheckCircle, X, FileSpreadsheet } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/components/ui/alert';

type EntityType = 'programs' | 'resources';

interface BulkImportPanelProps {
  entityType: EntityType;
  onImportComplete: () => void;
}

interface ValidationError {
  row: number;
  error: string;
}

interface ParsedRow {
  [key: string]: unknown;
}

// Required columns for each entity type
const REQUIRED_COLUMNS: Record<EntityType, string[]> = {
  programs: ['slug', 'title', 'short_desc', 'description', 'category', 'industry', 'location'],
  resources: ['slug', 'title', 'short_desc', 'kind', 'external_url'],
};

// All possible columns for template
const TEMPLATE_COLUMNS: Record<EntityType, string[]> = {
  programs: [
    'slug', 'title', 'short_desc', 'description', 'category', 'industry', 
    'location', 'deadline', 'start_date', 'tags', 'is_public', 'logo_url', 
    'cover_url', 'Link to apply', 'sub_industry', 'archived'
  ],
  resources: [
    'slug', 'title', 'short_desc', 'kind', 'external_url', 'description',
    'tags', 'is_public', 'logo_url', 'industry', 'industries', 'archived'
  ],
};

// Normalize header names (case-insensitive, handle underscores/spaces)
function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s_-]+/g, '_');
}

export function BulkImportPanel({ entityType, onImportComplete }: BulkImportPanelProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [validRows, setValidRows] = useState<ParsedRow[]>([]);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isReplaceMode, setIsReplaceMode] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [showReplaceConfirm, setShowReplaceConfirm] = useState(false);
  const { toast } = useToast();

  const entityLabel = entityType === 'programs' ? 'Programs' : 'Resources';

  const downloadTemplate = useCallback(async () => {
    const columns = TEMPLATE_COLUMNS[entityType];
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(entityLabel);
    
    // Add header row
    worksheet.addRow(columns);
    
    // Style header row
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true };
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
    });
    
    // Auto-fit columns
    columns.forEach((_, index) => {
      worksheet.getColumn(index + 1).width = 20;
    });
    
    // Generate and download file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entityType}-import-template.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [entityType, entityLabel]);

  const parseExcelFile = useCallback(async (selectedFile: File): Promise<ParsedRow[]> => {
    const buffer = await selectedFile.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    
    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
      throw new Error('No worksheet found in the Excel file');
    }
    
    const rows: ParsedRow[] = [];
    const headers: string[] = [];
    
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) {
        // First row is header
        row.eachCell((cell, colNumber) => {
          headers[colNumber - 1] = String(cell.value ?? '');
        });
      } else {
        // Data rows
        const rowData: ParsedRow = {};
        row.eachCell((cell, colNumber) => {
          const header = headers[colNumber - 1];
          if (header) {
            // Handle different cell value types
            let value = cell.value;
            if (value && typeof value === 'object') {
              // Handle rich text, hyperlinks, etc.
              if ('text' in value) {
                value = value.text;
              } else if ('result' in value) {
                value = value.result;
              }
            }
            rowData[header] = value ?? '';
          }
        });
        // Only add non-empty rows
        if (Object.keys(rowData).length > 0) {
          rows.push(rowData);
        }
      }
    });
    
    return rows;
  }, []);

  const parseFile = useCallback(async (selectedFile: File) => {
    const fileName = selectedFile.name.toLowerCase();
    
    try {
      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        return await parseExcelFile(selectedFile);
      } else if (fileName.endsWith('.csv')) {
        return new Promise<ParsedRow[]>((resolve, reject) => {
          Papa.parse(selectedFile, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
              resolve(results.data as ParsedRow[]);
            },
            error: (err) => {
              reject(err);
            },
          });
        });
      } else {
        throw new Error('Unsupported file format. Please use .xlsx or .csv');
      }
    } catch (error) {
      console.error('Error parsing file:', error);
      throw error;
    }
  }, [parseExcelFile]);

  const normalizeRows = useCallback((rows: ParsedRow[]): ParsedRow[] => {
    return rows.map(row => {
      const normalized: ParsedRow = {};
      for (const [key, value] of Object.entries(row)) {
        const normalizedKey = normalizeHeader(key);
        // Map common variations
        const keyMappings: Record<string, string> = {
          'link_to_apply': 'Link to apply',
          'apply_link': 'Link to apply',
          'application_link': 'Link to apply',
          'shortdesc': 'short_desc',
          'short_description': 'short_desc',
        };
        const finalKey = keyMappings[normalizedKey] || normalizedKey;
        normalized[finalKey] = value;
      }
      return normalized;
    });
  }, []);

  const validateRows = useCallback((rows: ParsedRow[]): { valid: ParsedRow[]; errors: ValidationError[] } => {
    const requiredColumns = REQUIRED_COLUMNS[entityType];
    const valid: ParsedRow[] = [];
    const validationErrors: ValidationError[] = [];
    const seenSlugs = new Set<string>();

    rows.forEach((row, index) => {
      const rowNum = index + 2; // +2 because row 1 is header, and we're 0-indexed
      
      // Check required fields
      for (const col of requiredColumns) {
        const value = row[col];
        if (!value || (typeof value === 'string' && !value.trim())) {
          validationErrors.push({ row: rowNum, error: `Missing required field: ${col}` });
          return;
        }
      }

      // Check for duplicate slugs
      const slug = String(row.slug || '').trim();
      if (seenSlugs.has(slug)) {
        validationErrors.push({ row: rowNum, error: `Duplicate slug: ${slug}` });
        return;
      }
      seenSlugs.add(slug);

      // Validate URL for resources
      if (entityType === 'resources' && row.external_url) {
        try {
          new URL(String(row.external_url));
        } catch {
          validationErrors.push({ row: rowNum, error: `Invalid URL format: ${row.external_url}` });
          return;
        }
      }

      // Parse tags if string
      const processedRow = { ...row };
      if (typeof processedRow.tags === 'string') {
        processedRow.tags = (processedRow.tags as string).split(/[;,]/).map(t => t.trim()).filter(Boolean);
      }
      if (typeof processedRow.industries === 'string') {
        processedRow.industries = (processedRow.industries as string).split(/[;,]/).map(t => t.trim()).filter(Boolean);
      }
      if (typeof processedRow.is_public === 'string') {
        const val = (processedRow.is_public as string).toLowerCase();
        processedRow.is_public = val === 'true' || val === 'yes' || val === '1';
      }

      // Parse archived column - support TRUE/FALSE, true/false, 1/0, yes/no
      if (processedRow.archived !== undefined && processedRow.archived !== null && processedRow.archived !== '') {
        const archivedVal = String(processedRow.archived).toLowerCase().trim();
        if (['true', 'yes', '1'].includes(archivedVal)) {
          processedRow.archived = true;
        } else if (['false', 'no', '0'].includes(archivedVal)) {
          processedRow.archived = false;
        } else {
          validationErrors.push({ row: rowNum, error: `Invalid archived value: ${processedRow.archived}. Use TRUE/FALSE, yes/no, or 1/0` });
          return;
        }
      } else {
        // If blank/missing, don't change existing status
        processedRow.archived = undefined;
      }

      valid.push(processedRow);
    });

    return { valid, errors: validationErrors };
  }, [entityType]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setParsedRows([]);
    setValidRows([]);
    setErrors([]);

    try {
      const rawRows = await parseFile(selectedFile);
      const normalizedRows = normalizeRows(rawRows);
      setParsedRows(normalizedRows);
      
      const { valid, errors: validationErrors } = validateRows(normalizedRows);
      setValidRows(valid);
      setErrors(validationErrors);
      setShowPreview(true);
    } catch (error) {
      console.error('Error processing file:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to parse file',
        variant: 'destructive',
      });
    }
  };

  const handleImport = async () => {
    if (isReplaceMode && !showReplaceConfirm) {
      setShowReplaceConfirm(true);
      return;
    }

    setIsImporting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      const functionName = entityType === 'programs' 
        ? 'admin-import-programs' 
        : 'admin-import-resources';

      const response = await supabase.functions.invoke(functionName, {
        body: {
          rows: validRows,
          mode: isReplaceMode ? 'replace' : 'upsert',
        },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      const result = response.data;
      
      toast({
        title: 'Import Complete',
        description: `Inserted: ${result.insertedCount}, Updated: ${result.updatedCount}, Skipped: ${result.skippedCount}${result.deletedCount ? `, Deleted: ${result.deletedCount}` : ''}`,
      });

      // Reset state
      setFile(null);
      setParsedRows([]);
      setValidRows([]);
      setErrors([]);
      setShowPreview(false);
      setShowReplaceConfirm(false);
      onImportComplete();
    } catch (error) {
      console.error('Import error:', error);
      toast({
        title: 'Import Failed',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setIsImporting(false);
    }
  };

  const resetImport = () => {
    setFile(null);
    setParsedRows([]);
    setValidRows([]);
    setErrors([]);
    setShowPreview(false);
    setShowReplaceConfirm(false);
  };

  return (
    <div className="border rounded-lg p-4 space-y-4 bg-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-medium">Bulk Import (Excel/CSV)</h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={downloadTemplate}
          className="flex items-center gap-2"
        >
          <Download className="h-4 w-4" />
          Download Template
        </Button>
      </div>

      {!showPreview ? (
        <div className="space-y-4">
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <Label htmlFor="file-upload">Select file (.xlsx or .csv)</Label>
            <Input
              id="file-upload"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Required columns: {REQUIRED_COLUMNS[entityType].join(', ')}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="flex items-center gap-1">
                <FileSpreadsheet className="h-3 w-3" />
                {file?.name}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {parsedRows.length} rows detected
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={resetImport}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-sm">{validRows.length} valid rows</span>
            </div>
            {errors.length > 0 && (
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <span className="text-sm text-destructive">{errors.length} invalid rows</span>
              </div>
            )}
          </div>

          {errors.length > 0 && (
            <ScrollArea className="h-40 border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">Row</TableHead>
                    <TableHead>Error</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {errors.slice(0, 50).map((err, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{err.row}</TableCell>
                      <TableCell className="text-destructive">{err.error}</TableCell>
                    </TableRow>
                  ))}
                  {errors.length > 50 && (
                    <TableRow>
                      <TableCell colSpan={2} className="text-center text-muted-foreground">
                        ... and {errors.length - 50} more errors
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          )}

          <div className="flex items-center space-x-2">
            <Switch
              id="replace-mode"
              checked={isReplaceMode}
              onCheckedChange={setIsReplaceMode}
            />
            <Label htmlFor="replace-mode" className="text-sm">
              Replace Mode (delete rows not in file)
            </Label>
          </div>

          {isReplaceMode && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Warning</AlertTitle>
              <AlertDescription>
                Replace mode will delete all existing {entityLabel.toLowerCase()} not present in your file.
                This action cannot be undone.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2">
            <Button
              onClick={handleImport}
              disabled={validRows.length === 0 || isImporting}
              className="flex items-center gap-2"
            >
              <Upload className="h-4 w-4" />
              {isImporting ? 'Importing...' : `Import ${validRows.length} ${entityLabel}`}
            </Button>
            <Button variant="outline" onClick={resetImport}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Replace Mode Confirmation Dialog */}
      <Dialog open={showReplaceConfirm} onOpenChange={setShowReplaceConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Replace Mode</DialogTitle>
            <DialogDescription>
              You are about to replace all existing {entityLabel.toLowerCase()} with the contents of your file.
              Any {entityLabel.toLowerCase()} not in your file will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReplaceConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleImport} disabled={isImporting}>
              {isImporting ? 'Importing...' : 'Confirm Replace'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
