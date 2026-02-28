'use client'

import React from 'react'
import { FiFileText } from 'react-icons/fi'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

interface HeaderSectionProps {
  sampleMode: boolean
  onSampleModeChange: (val: boolean) => void
}

export default function HeaderSection({ sampleMode, onSampleModeChange }: HeaderSectionProps) {
  return (
    <div className="w-full border-b border-border bg-card/50 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
              <FiFileText className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">Bulk Certificate Generator</h1>
              <p className="text-sm text-muted-foreground mt-0.5">Generate personalized certificates in bulk from templates and data files</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
            <Switch
              id="sample-toggle"
              checked={sampleMode}
              onCheckedChange={onSampleModeChange}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
