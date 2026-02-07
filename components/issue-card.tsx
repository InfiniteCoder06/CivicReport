'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatTimestamp, formatAddress, formatIPFSHash } from '@/lib/web3-utils'
import { getIPFSUrl } from '@/lib/pinata'
import { MapPin, Calendar, User, ImageIcon } from 'lucide-react'
import { IssueStatus } from '@/lib/contract'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'

interface IssueCardProps {
  id: number
  reporter: string
  location: string
  description: string
  imageHash?: string
  status: IssueStatus
  timestamp: number
  onStatusChange?: (status: IssueStatus) => void
  isAdmin?: boolean
}

const statusColors: Record<IssueStatus, string> = {
  'Reported': 'bg-blue-100 text-blue-800',
  'Under Review': 'bg-purple-100 text-purple-800',
  'In Progress': 'bg-yellow-100 text-yellow-800',
  'Resolved': 'bg-green-100 text-green-800',
  'Rejected': 'bg-red-100 text-red-800',
}

export function IssueCard({
  id,
  reporter,
  location,
  description,
  imageHash,
  status,
  timestamp,
  onStatusChange,
  isAdmin = false,
}: IssueCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline">#{id}</Badge>
              <Badge className={statusColors[status]}>
                {status}
              </Badge>
            </div>
            <CardTitle className="text-lg">{location}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Image Preview */}
        {imageHash && (
          <div className="relative h-40 bg-gray-100 rounded-lg overflow-hidden">
            <Image
              src={getIPFSUrl(imageHash)}
              alt={`Issue at ${location}`}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              unoptimized
            />
          </div>
        )}

        {/* Description */}
        <div>
          <p className="text-sm font-medium mb-1">Issue Description</p>
          <p className="text-sm text-muted-foreground line-clamp-3">
            {description}
          </p>
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="h-4 w-4" />
            <span>{formatAddress(reporter)}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{formatTimestamp(timestamp)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" className="flex-1 bg-transparent">
            View Details
          </Button>
          {isAdmin && (
            <Button size="sm" className="flex-1">
              Update Status
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
