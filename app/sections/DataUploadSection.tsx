'use client'

import React, { useRef, useCallback } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

const IconUpload = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
)

const IconFile = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
    <polyline points="13 2 13 9 20 9" />
  </svg>
)

const IconX = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

const IconAlertCircle = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
)

const IconTable = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="3" y1="15" x2="21" y2="15" />
    <line x1="9" y1="3" x2="9" y2="21" />
    <line x1="15" y1="3" x2="15" y2="21" />
  </svg>
)

const IconLink = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
)

interface UploadedFileInfo {
  name: string
  size: number
  type: string
}

interface DataUploadSectionProps {
  dataMode: 'file' | 'sheets'
  dataFile: UploadedFileInfo | null
  dataAssetIds: string[]
  columnHeaders: string[]
  googleSheetsUrl: string
  sheetsColumnInput: string
  isUploading: boolean
  uploadError: string | null
  onDataModeChange: (mode: 'file' | 'sheets') => void
  onUploadData: (file: File) => void
  onRemoveData: () => void
  onGoogleSheetsUrlChange: (val: string) => void
  onSheetsColumnInputChange: (val: string) => void
  onParseSheetsColumns: () => void
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1048576).toFixed(1) + ' MB'
}

export default function DataUploadSection({
  dataMode,
  dataFile,
  dataAssetIds,
  columnHeaders,
  googleSheetsUrl,
  sheetsColumnInput,
  isUploading,
  uploadError,
  onDataModeChange,
  onUploadData,
  onRemoveData,
  onGoogleSheetsUrlChange,
  onSheetsColumnInputChange,
  onParseSheetsColumns,
}: DataUploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const file = e.dataTransfer.files?.[0]
    if (file) {
      const ext = '.' + file.name.split('.').pop()?.toLowerCase()
      if (['.csv', '.xlsx', '.xls'].includes(ext)) {
        onUploadData(file)
      }
    }
  }, [onUploadData])

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onUploadData(file)
    }
    if (e.target) e.target.value = ''
  }, [onUploadData])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">2</span>
          Add Recipient Data
        </CardTitle>
        <CardDescription>Upload a CSV/Excel file or connect to Google Sheets with your recipient data</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={dataMode} onValueChange={(v) => onDataModeChange(v as 'file' | 'sheets')}>
          <TabsList className="mb-4">
            <TabsTrigger value="file" className="flex items-center gap-1.5">
              <IconTable className="w-3.5 h-3.5" />
              Upload File
            </TabsTrigger>
            <TabsTrigger value="sheets" className="flex items-center gap-1.5">
              <IconLink className="w-3.5 h-3.5" />
              Google Sheets
            </TabsTrigger>
          </TabsList>

          <TabsContent value="file" className="space-y-4">
            {!dataFile ? (
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer transition-colors hover:border-primary/50 hover:bg-muted/30"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <IconUpload className="w-8 h-8 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm font-medium text-foreground">Drag and drop your data file here</p>
                <p className="text-xs text-muted-foreground mt-1">or click to browse. Accepted: CSV, XLSX, XLS</p>
                {isUploading && (
                  <div className="mt-3 flex items-center justify-center gap-2 text-sm text-primary">
                    <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    Uploading...
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <IconFile className="w-5 h-5 text-primary flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{dataFile.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(dataFile.size)}</p>
                  </div>
                  {dataAssetIds.length > 0 && (
                    <Badge variant="secondary" className="text-xs">Uploaded</Badge>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={onRemoveData}>
                  <IconX className="w-4 h-4" />
                </Button>
              </div>
            )}

            {uploadError && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
                <IconAlertCircle className="w-4 h-4 flex-shrink-0" />
                {uploadError}
              </div>
            )}

            {columnHeaders.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Detected Columns</Label>
                <div className="flex flex-wrap gap-1.5">
                  {columnHeaders.map((h) => (
                    <Badge key={h} variant="outline" className="text-xs">{h}</Badge>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="sheets" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sheets-url">Google Sheets URL or ID</Label>
              <Input
                id="sheets-url"
                placeholder="https://docs.google.com/spreadsheets/d/..."
                value={googleSheetsUrl}
                onChange={(e) => onGoogleSheetsUrlChange(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Paste the full Google Sheets URL or the spreadsheet ID</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sheets-columns">Column Headers</Label>
              <div className="flex gap-2">
                <Input
                  id="sheets-columns"
                  placeholder="e.g. Name, Email, Course, Date"
                  value={sheetsColumnInput}
                  onChange={(e) => onSheetsColumnInputChange(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') onParseSheetsColumns() }}
                />
                <Button variant="secondary" onClick={onParseSheetsColumns} disabled={!sheetsColumnInput.trim()}>
                  Set
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">Enter column headers from your spreadsheet, separated by commas</p>
            </div>

            {columnHeaders.length > 0 && dataMode === 'sheets' && (
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Column Headers</Label>
                <div className="flex flex-wrap gap-1.5">
                  {columnHeaders.map((h) => (
                    <Badge key={h} variant="outline" className="text-xs">{h}</Badge>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
