'use client'

import React, { useRef, useCallback } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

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

interface UploadedFileInfo {
  name: string
  size: number
  type: string
}

interface TemplateUploadSectionProps {
  templateFile: UploadedFileInfo | null
  templateAssetIds: string[]
  placeholderInput: string
  placeholders: string[]
  isUploading: boolean
  uploadError: string | null
  onUploadTemplate: (file: File) => void
  onRemoveTemplate: () => void
  onPlaceholderInputChange: (val: string) => void
  onParsePlaceholders: () => void
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1048576).toFixed(1) + ' MB'
}

const ACCEPTED_TYPES = ['.pdf', '.png', '.jpg', '.jpeg']

export default function TemplateUploadSection({
  templateFile,
  templateAssetIds,
  placeholderInput,
  placeholders,
  isUploading,
  uploadError,
  onUploadTemplate,
  onRemoveTemplate,
  onPlaceholderInputChange,
  onParsePlaceholders,
}: TemplateUploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const file = e.dataTransfer.files?.[0]
    if (file) {
      const ext = '.' + file.name.split('.').pop()?.toLowerCase()
      if (ACCEPTED_TYPES.includes(ext)) {
        onUploadTemplate(file)
      }
    }
  }, [onUploadTemplate])

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onUploadTemplate(file)
    }
    if (e.target) e.target.value = ''
  }, [onUploadTemplate])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">1</span>
          Upload Certificate Template
        </CardTitle>
        <CardDescription>Upload a PDF, PNG, or JPG template with placeholders like {'{{name}}'}, {'{{date}}'}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!templateFile ? (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer transition-colors hover:border-primary/50 hover:bg-muted/30"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileChange}
              className="hidden"
            />
            <IconUpload className="w-8 h-8 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm font-medium text-foreground">Drag and drop your template here</p>
            <p className="text-xs text-muted-foreground mt-1">or click to browse. Accepted: PDF, PNG, JPG</p>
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
                <p className="text-sm font-medium text-foreground">{templateFile.name}</p>
                <p className="text-xs text-muted-foreground">{formatFileSize(templateFile.size)}</p>
              </div>
              {templateAssetIds.length > 0 && (
                <Badge variant="secondary" className="text-xs">Uploaded</Badge>
              )}
            </div>
            <Button variant="ghost" size="sm" onClick={onRemoveTemplate}>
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

        <div className="space-y-2">
          <Label htmlFor="placeholders">Template Placeholders</Label>
          <div className="flex gap-2">
            <Input
              id="placeholders"
              placeholder="e.g. {{name}}, {{date}}, {{course}}"
              value={placeholderInput}
              onChange={(e) => onPlaceholderInputChange(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') onParsePlaceholders() }}
            />
            <Button variant="secondary" onClick={onParsePlaceholders} disabled={!placeholderInput.trim()}>
              Set
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">Enter the placeholder names used in your template, separated by commas</p>
          {placeholders.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {placeholders.map((p) => (
                <Badge key={p} variant="outline" className="text-xs">{`{{${p}}}`}</Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
