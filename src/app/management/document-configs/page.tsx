'use client'

import { useEffect, useState } from 'react'
import { Plus, Search, Edit, Trash2, FileText, Settings } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { DocumentConfig } from '@/types/api'
import managementAPI from '@/lib/api/management'
import { getDocumentTypeLabel } from '@/types/constants'
import { ManagementLayout } from '@/components/layout/management-layout'
import Link from 'next/link'

export default function DocumentConfigsPage() {
  const [documentConfigs, setDocumentConfigs] = useState<DocumentConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [deleteConfig, setDeleteConfig] = useState<DocumentConfig | null>(null)

  useEffect(() => {
    loadDocumentConfigs()
  }, [])

  const loadDocumentConfigs = async () => {
    try {
      const response = await managementAPI.listDocumentConfigs()
      setDocumentConfigs(response.data || [])
    } catch (error) {
      toast.error('Failed to load document configurations')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (config: DocumentConfig) => {
    try {
      await managementAPI.deleteDocumentConfig(config.id)
      toast.success('Document configuration deleted successfully')
      loadDocumentConfigs()
      setDeleteConfig(null)
    } catch (error) {
      toast.error('Failed to delete document configuration')
    }
  }

  const filteredConfigs = documentConfigs.filter(config =>
    config.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    config.template_path.toLowerCase().includes(searchTerm.toLowerCase()) ||
    config.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <ManagementLayout>
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-sm text-muted-foreground">Loading document configurations...</div>
        </div>
      </ManagementLayout>
    )
  }

  return (
    <ManagementLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Document Configurations</h1>
            <p className="text-muted-foreground">Manage document templates and field configurations</p>
          </div>
          <Button asChild>
            <Link href="/management/document-configs/create">
              <Plus className="h-4 w-4 mr-2" />
              Add Configuration
            </Link>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Configurations</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{documentConfigs.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Configurations</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {documentConfigs.filter(config => config.is_active).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Fields</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {documentConfigs.reduce((sum, config) => sum + (config.fields?.length || 0), 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4" />
              <Input
                placeholder="Search by template path, document type, or description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Template Path</TableHead>
                  <TableHead>Document Type</TableHead>
                  <TableHead>Fields</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredConfigs.map((config) => (
                  <TableRow key={config.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{config.template_path}</div>
                        {config.description && (
                          <div className="text-sm text-muted-foreground">{config.description}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{getDocumentTypeLabel(config.type)}</div>
                        <div className="text-sm text-muted-foreground">{config.type}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{config.fields?.length || 0} fields</div>
                      {config.fields && config.fields.length > 0 && (
                        <div className="text-sm text-muted-foreground">
                          {config.fields.slice(0, 3).map(field => field.field_name).join(', ')}
                          {config.fields.length > 3 && '...'}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={config.is_active ? 'default' : 'secondary'}>
                        {config.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {config.created_at ? new Date(config.created_at).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          asChild
                        >
                          <Link href={`/management/document-configs/edit/${config.id}`}>
                            <Edit className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfig(config)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredConfigs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">
                      {searchTerm ? 'No document configurations found matching your search.' : 'No document configurations found.'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Delete Confirmation Dialog */}
        <Dialog open={!!deleteConfig} onOpenChange={() => setDeleteConfig(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Document Configuration</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete the configuration &quot;{deleteConfig?.template_path}&quot;?
                This action cannot be undone and will affect any documents using this configuration.
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setDeleteConfig(null)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={() => deleteConfig && handleDelete(deleteConfig)}>
                Delete
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </ManagementLayout>
  )
}
