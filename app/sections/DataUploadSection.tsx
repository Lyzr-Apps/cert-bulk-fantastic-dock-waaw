'use client'

import React, { useRef, useCallback } from 'react'
import { FiUpload, FiFile, FiX, FiAlertCircle, FiLink, FiTable } from 'react-icons/fi'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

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
              <FiTable className="w-3.5 h-3.5" />
              Upload File
            </TabsTrigger>
            <TabsTrigger value="sheets" className="flex items-center gap-1.5">
              <FiLink className="w-3.5 h-3.5" />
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
                <FiUpload className="w-8 h-8 mx-auto text-muted-foreground mb-3" />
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
                  <FiFile className="w-5 h-5 text-primary flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{dataFile.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(dataFile.size)}</p>
                  </div>
                  {dataAssetIds.length > 0 && (
                    <Badge variant="secondary" className="text-xs">Uploaded</Badge>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={onRemoveData}>
                  <FiX className="w-4 h-4" />
                </Button>
              </div>
            )}

            {uploadError && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
                <FiAlertCircle className="w-4 h-4 flex-shrink-0" />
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
