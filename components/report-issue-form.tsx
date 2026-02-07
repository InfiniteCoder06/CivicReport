'use client'

import React from "react"

import { useState, useRef } from 'react'
import { useAccount } from 'wagmi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, MapPin, ImagePlus, Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { toast } from 'sonner'

interface ReportIssueFormProps {
  onSuccess?: () => void
}

export function ReportIssueForm({ onSuccess }: ReportIssueFormProps) {
  const { address, isConnected } = useAccount()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [formData, setFormData] = useState({
    location: '',
    description: '',
    image: null as File | null,
    imagePreview: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData(prev => ({
        ...prev,
        image: file,
        imagePreview: URL.createObjectURL(file),
      }))
      setError(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!isConnected || !address) {
      setError('Please connect your wallet first')
      return
    }

    if (!formData.location.trim()) {
      setError('Please enter a location')
      return
    }

    if (!formData.description.trim()) {
      setError('Please describe the issue')
      return
    }

    if (!formData.image) {
      setError('Please upload an image')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Upload image and metadata to IPFS via API route
      toast.info('Uploading to IPFS...')

      const formDataObj = new FormData()
      formDataObj.append('file', formData.image)
      formDataObj.append('location', formData.location)
      formDataObj.append('description', formData.description)
      formDataObj.append('reporter', address)

      const uploadResponse = await fetch('/api/upload-to-ipfs', {
        method: 'POST',
        body: formDataObj,
      })

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload to IPFS')
      }

      const { imageHash, metadataHash } = await uploadResponse.json()

      toast.success('Uploaded to IPFS successfully!')

      // TODO: Submit the issue to the smart contract with imageHash
      console.log('Issue data uploaded to IPFS:', {
        imageHash,
        metadataHash,
        location: formData.location,
        description: formData.description,
        reporter: address,
      })

      // For now, simulate blockchain transaction
      toast.info('Submitting to blockchain...')
      await new Promise(resolve => setTimeout(resolve, 1000))

      toast.success('Issue reported successfully!')

      // Reset form
      setFormData({
        location: '',
        description: '',
        image: null,
        imagePreview: '',
      })

      onSuccess?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to report issue')
    } finally {
      setLoading(false)
    }
  }

  if (!isConnected) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please connect your wallet to report an issue
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Report a Civic Issue</CardTitle>
        <CardDescription>
          Help improve your community by reporting infrastructure and public service issues
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Location
              </div>
            </label>
            <Input
              placeholder="Enter the location of the issue (address or coordinates)"
              value={formData.location}
              onChange={(e) =>
                setFormData(prev => ({ ...prev, location: e.target.value }))
              }
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Issue Description</label>
            <Textarea
              placeholder="Describe the issue in detail (e.g., pothole, broken streetlight, overflowing trash bin)"
              value={formData.description}
              onChange={(e) =>
                setFormData(prev => ({ ...prev, description: e.target.value }))
              }
              rows={5}
              disabled={loading}
              className="resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              <div className="flex items-center gap-2">
                <ImagePlus className="h-4 w-4" />
                Upload Image
              </div>
            </label>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary hover:bg-accent/50 transition-colors"
            >
              {formData.imagePreview ? (
                <div className="space-y-3">
                  <img
                    src={formData.imagePreview || "/placeholder.svg"}
                    alt="Preview"
                    className="h-40 w-full object-cover rounded-md mx-auto"
                  />
                  <p className="text-sm text-muted-foreground">
                    {formData.image?.name}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <ImagePlus className="h-10 w-10 text-muted-foreground mx-auto" />
                  <p className="text-sm font-medium">Click to upload image</p>
                  <p className="text-xs text-muted-foreground">
                    PNG, JPG or GIF (max. 5MB)
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                disabled={loading}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={loading || !formData.location || !formData.description || !formData.image}
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Reporting Issue...
              </>
            ) : (
              'Report Issue'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
