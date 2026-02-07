'use client'

import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { IssueCard } from './issue-card'
import { IssueStatus } from '@/lib/contract'
import { AlertCircle, Search, Filter, Loader2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface Issue {
  id: number
  reporter: string
  location: string
  description: string
  imageHash?: string
  status: IssueStatus
  timestamp: number
}

export function IssuesDashboard() {
  const { isConnected } = useAccount()
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'All'>('All')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchIssues = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch('/api/get-issues')

        if (!response.ok) {
          throw new Error('Failed to fetch issues from IPFS')
        }
        const data = await response.json()

        const transformedIssues: Issue[] = data.issues.map((issue: any, index: number) => ({
          id: index + 1,
          reporter: issue.reporter || 'Unknown',
          location: issue.location,
          description: issue.description,
          imageHash: issue.imageHash,
          status: (issue.status || 'Reported') as IssueStatus,
          timestamp: issue.timestamp ? new Date(issue.timestamp).getTime() / 1000 : Date.now() / 1000,
        }))

        setIssues(transformedIssues)
      } catch (error) {
        console.error('Failed to fetch issues:', error)
        setError(error instanceof Error ? error.message : 'Failed to load issues')
        setIssues([])
      } finally {
        setLoading(false)
      }
    }

    if (isConnected) {
      fetchIssues()
    }
  }, [isConnected])

  const filteredIssues = issues.filter(issue => {
    const matchesSearch =
      issue.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'All' || issue.status === statusFilter
    return matchesSearch && matchesStatus
  })

  if (!isConnected) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Connect your wallet to view issues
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
          <CardTitle>Civic Issues Dashboard</CardTitle>
          <CardDescription>
            Track and monitor reported issues from IPFS storage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-4 flex-col sm:flex-row">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search issues by location or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value as IssueStatus | 'All')}
              >
                <SelectTrigger className="w-full sm:w-48">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  <SelectItem value="Reported">Reported</SelectItem>
                  <SelectItem value="Under Review">Under Review</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Resolved">Resolved</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Card className="bg-blue-50">
                <CardContent className="pt-4">
                  <div className="text-2xl font-bold text-blue-600">
                    {issues.length}
                  </div>
                  <p className="text-xs text-blue-600/70">Total Issues</p>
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
              <Card className="bg-purple-50">
                <CardContent className="pt-4">
                  <div className="text-2xl font-bold text-purple-600">
                    {issues.filter(i => i.status === 'Reported').length}
                  </div>
                  <p className="text-xs text-purple-600/70">Pending</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Issues List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          {filteredIssues.length} {filteredIssues.length === 1 ? 'Issue' : 'Issues'} Found
        </h2>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Loading issues from IPFS...</p>
          </div>
        ) : filteredIssues.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-2">
                {searchTerm || statusFilter !== 'All'
                  ? 'No issues found matching your criteria'
                  : 'No issues have been reported yet'}
              </p>
              {!searchTerm && statusFilter === 'All' && (
                <p className="text-sm text-muted-foreground">
                  Be the first to report an issue by going to the Report tab
                </p>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredIssues.map(issue => (
              <IssueCard
                key={issue.id}
                {...issue}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
