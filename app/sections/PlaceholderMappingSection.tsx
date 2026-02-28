'use client'

import React from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'

const IconCheck = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const IconAlertTriangle = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

const IconArrowRight = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
)

interface PlaceholderMappingSectionProps {
  placeholders: string[]
  columnHeaders: string[]
  mappings: Record<string, string>
  onMappingChange: (placeholder: string, column: string) => void
}

export default function PlaceholderMappingSection({
  placeholders,
  columnHeaders,
  mappings,
  onMappingChange,
}: PlaceholderMappingSectionProps) {
  const allMapped = placeholders.length > 0 && placeholders.every((p) => !!mappings[p])
  const hasBothSides = placeholders.length > 0 && columnHeaders.length > 0

  if (placeholders.length === 0 && columnHeaders.length === 0) {
    return (
      <Card className="opacity-60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-muted-foreground text-xs font-bold">3</span>
            Map Placeholders to Data
          </CardTitle>
          <CardDescription>Upload a template and data source first to map placeholders to columns</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">3</span>
          Map Placeholders to Data
        </CardTitle>
        <CardDescription>
          Connect each template placeholder to a column from your data source
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasBothSides && (
          <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
            <IconAlertTriangle className="w-4 h-4 flex-shrink-0" />
            {placeholders.length === 0
              ? 'Set placeholders in the template section above'
              : 'Add data columns in the data section above'}
          </div>
        )}

        {hasBothSides && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {Object.keys(mappings).filter((k) => !!mappings[k]).length} of {placeholders.length} mapped
              </span>
              {allMapped ? (
                <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                  <IconCheck className="w-3 h-3 mr-1" /> All Mapped
                </Badge>
              ) : (
                <Badge variant="outline" className="text-amber-600 border-amber-500/30">
                  <IconAlertTriangle className="w-3 h-3 mr-1" /> Incomplete
                </Badge>
              )}
            </div>

            <div className="space-y-3">
              {placeholders.map((placeholder) => (
                <div key={placeholder} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <Label className="text-xs text-muted-foreground mb-1 block">Placeholder</Label>
                    <div className="px-3 py-2 bg-muted/50 rounded-md border border-border text-sm font-mono truncate">
                      {`{{${placeholder}}}`}
                    </div>
                  </div>
                  <div className="flex items-center text-muted-foreground pt-5">
                    <IconArrowRight />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Label className="text-xs text-muted-foreground mb-1 block">Data Column</Label>
                    <Select
                      value={mappings[placeholder] || ''}
                      onValueChange={(val) => onMappingChange(placeholder, val)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select column..." />
                      </SelectTrigger>
                      <SelectContent>
                        {columnHeaders.map((col) => (
                          <SelectItem key={col} value={col}>{col}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
