'use client'

import React from "react"

import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { IssueStatus } from '@/lib/contract'
import { AlertCircle, Loader2, Shield, CheckCircle, Clock, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { formatAddress, formatTimestamp } from '@/lib/web3-utils'

interface Issue {
  id: number
  cid: string
  reporter: string
  location: string
  description: string
  imageHash?: string
  status: IssueStatus
  timestamp: number
  updatedBy?: string
  updatedAt?: string
}

interface AdminPanelProps {
  adminAddress?: string
  onStatusUpdate?: (issueId: number, status: IssueStatus) => Promise<void>
}

const ADMIN_ADDRESSES = [
  '0x7e9B83Ca7A390Cb5C0B37Ea7A02070B072F2F060'
]

const statusColors: Record<IssueStatus, string> = {
  'Reported': 'bg-blue-100 text-blue-800',
  'Under Review': 'bg-purple-100 text-purple-800',
  'In Progress': 'bg-yellow-100 text-yellow-800',
  'Resolved': 'bg-green-100 text-green-800',
  'Rejected': 'bg-red-100 text-red-800',
}

export function AdminPanel({ adminAddress, onStatusUpdate }: AdminPanelProps) {
  const { address } = useAccount()
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<number | null>(null)
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null)
  const [newStatus, setNewStatus] = useState<IssueStatus>('Under Review')

  const isAdmin = address && ADMIN_ADDRESSES.includes(address.toString())

  useEffect(() => {
    if (isAdmin) {
      fetchIssues()
    }
  }, [isAdmin])

  const fetchIssues = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/get-issues')
      if (!response.ok) throw new Error('Failed to fetch issues')

      const data = await response.json()
      const transformedIssues: Issue[] = data.issues.map((issue: any, index: number) => ({
        id: index + 1,
        cid: issue.cid,
        reporter: issue.reporter || 'Unknown',
        location: issue.location,
        description: issue.description,
        imageHash: issue.imageHash,
        status: (issue.status || 'Reported') as IssueStatus,
        timestamp: issue.timestamp ? new Date(issue.timestamp).getTime() / 1000 : Date.now() / 1000,
        updatedBy: issue.updatedBy,
        updatedAt: issue.updatedAt,
      }))

      setIssues(transformedIssues)
    } catch (error) {
      console.error('Failed to fetch issues:', error)
      toast.error('Failed to load issues')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (issue: Issue) => {
    if (!address) {
      toast.error('Please connect your wallet')
      return
    }

    setUpdating(issue.id)

    try {
      toast.info('Updating issue status on IPFS...')

      const response = await fetch('/api/update-issue-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issueId: issue.id,
          cid: issue.cid,
          newStatus,
          adminAddress: address,
        }),
      })

      if (!response.ok) throw new Error('Failed to update status')

      const data = await response.json()

      toast.success(`Issue #${issue.id} status updated to ${newStatus}`)

      // Refresh issues list
      await fetchIssues()
      setSelectedIssue(null)

      if (onStatusUpdate) {
        await onStatusUpdate(issue.id, newStatus)
      }
    } catch (error) {
      console.error('Error updating status:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to update status')
    } finally {
      setUpdating(null)
    }
  }

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Admin access required. Contact the platform administrator.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Admin Panel
              </CardTitle>
              <CardDescription>
                Manage civic issues and update statuses on IPFS
              </CardDescription>
            </div>
            <Button
              onClick={fetchIssues}
              variant="outline"
              size="sm"
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Admin Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <Card className="bg-blue-50">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold text-blue-600">
                  {issues.length}
                </div>
                <p className="text-xs text-blue-600/70">Total Issues</p>
              </CardContent>
            </Card>
            <Card className="bg-purple-50">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold text-purple-600">
                  {issues.filter(i => i.status === 'Under Review').length}
                </div>
                <p className="text-xs text-purple-600/70">Under Review</p>
              </CardContent>
            </Card>
            <Card className="bg-yellow-50">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold text-yellow-600">
                  {issues.filter(i => i.status === 'In Progress').length}
                </div>
                <p className="text-xs text-yellow-600/70">In Progress</p>
              </CardContent>
            </Card>
            <Card className="bg-green-50">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold text-green-600">
                  {issues.filter(i => i.status === 'Resolved').length}
                </div>
                <p className="text-xs text-green-600/70">Resolved</p>
              </CardContent>
            </Card>
          </div>

          {/* Admin Info */}
          <div className="mb-6 p-4 bg-primary/5 rounded-lg">
            <h4 className="text-sm font-semibold mb-2">Admin Information</h4>
            <div className="text-xs text-muted-foreground space-y-1">
              <div>Current Admin: {formatAddress(address || '')}</div>
              <div>Status updates are recorded on IPFS</div>
              <div>All changes create new metadata versions</div>
            </div>
          </div>

          {/* Issues Table */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading issues...</p>
            </div>
          ) : issues.length === 0 ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                No issues found. Issues will appear here once reported.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-3">
              <h3 className="font-semibold text-sm">Manage Issues</h3>
              {issues.map((issue) => (
                <Card key={issue.id} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      {/* Issue Header */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant="outline">#{issue.id}</Badge>
                            <Badge className={statusColors[issue.status]}>
                              {issue.status}
                            </Badge>
                          </div>
                          <h4 className="font-semibold truncate">{issue.location}</h4>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {issue.description}
                          </p>
                        </div>
                      </div>

                      {/* Issue Details */}
                      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                        <div>
                          <span className="font-medium">Reporter:</span> {formatAddress(issue.reporter)}
                        </div>
                        <div>
                          <span className="font-medium">Reported:</span> {formatTimestamp(issue.timestamp)}
                        </div>
                        {issue.updatedBy && (
                          <>
                            <div>
                              <span className="font-medium">Updated by:</span> {formatAddress(issue.updatedBy)}
                            </div>
                            <div>
                              <span className="font-medium">Updated:</span> {issue.updatedAt ? new Date(issue.updatedAt).toLocaleDateString() : 'N/A'}
                            </div>
                          </>
                        )}
                      </div>

                      {/* Status Update Controls */}
                      {selectedIssue?.id === issue.id ? (
                        <div className="flex gap-2 pt-2 border-t">
                          <Select
                            value={newStatus}
                            onValueChange={(value) => setNewStatus(value as IssueStatus)}
                            disabled={updating === issue.id}
                          >
                            <SelectTrigger className="flex-1">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Reported">Reported</SelectItem>
                              <SelectItem value="Under Review">Under Review</SelectItem>
                              <SelectItem value="In Progress">In Progress</SelectItem>
                              <SelectItem value="Resolved">Resolved</SelectItem>
                              <SelectItem value="Rejected">Rejected</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            onClick={() => handleStatusUpdate(issue)}
                            disabled={updating === issue.id}
                            size="sm"
                          >
                            {updating === issue.id ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Updating...
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Update
                              </>
                            )}
                          </Button>
                          <Button
                            onClick={() => setSelectedIssue(null)}
                            variant="outline"
                            size="sm"
                            disabled={updating === issue.id}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <Button
                          onClick={() => {
                            setSelectedIssue(issue)
                            setNewStatus(issue.status)
                          }}
                          variant="outline"
                          size="sm"
                          className="w-full mt-2"
                        >
                          <Clock className="h-4 w-4 mr-2" />
                          Change Status
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
