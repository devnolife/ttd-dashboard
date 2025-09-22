'use client'

import { useEffect, useState } from 'react'
import { Plus, Search, Edit, Trash2, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { SignatureConfig } from '@/types/api'
import managementAPI from '@/lib/api/management'
import { getDocumentTypeLabel, getRoleLabel } from '@/types/constants'
import { ManagementLayout } from '@/components/layout/management-layout'
import Link from 'next/link'

export default function SignatureConfigsPage() {
  const [signatureConfigs, setSignatureConfigs] = useState<SignatureConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [deleteConfig, setDeleteConfig] = useState<SignatureConfig | null>(null)

  useEffect(() => {
    loadSignatureConfigs()
  }, [])

  const loadSignatureConfigs = async () => {
    try {
      const response = await managementAPI.listSignatureConfigs()
      setSignatureConfigs(response.data || [])
    } catch (error) {
      toast.error('Failed to load signature configurations')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (config: SignatureConfig) => {
    try {
      await managementAPI.deleteSignatureConfig(config.document_type)
      toast.success('Signature configuration deleted successfully')
      loadSignatureConfigs()
      setDeleteConfig(null)
    } catch (error) {
      toast.error('Failed to delete signature configuration')
    }
  }

  const filteredConfigs = signatureConfigs.filter(config =>
    config.document_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    config.required_signature_count?.toString().includes(searchTerm) ||
    config.required_roles?.some(role =>
      getRoleLabel(role).toLowerCase().includes(searchTerm.toLowerCase())
    )
  )

  const getRequiredRolesBadges = (roles: string[]) => {
    return roles.map((role, index) => (
      <Badge key={index} variant="secondary" className="mr-1">
        {getRoleLabel(role)}
      </Badge>
    ))
  }

  if (loading) {
    return (
      <ManagementLayout>
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-sm text-muted-foreground">Loading signature configurations...</div>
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
            <h1 className="text-2xl font-bold">Signature Configurations</h1>
            <p className="text-muted-foreground">Manage document signature requirements</p>
          </div>
          <Button asChild>
            <Link href="/management/signature-configs/create">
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
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{signatureConfigs.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Configurations</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {signatureConfigs.filter(config => config.is_active).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Required Signatures</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {signatureConfigs.length > 0
                  ? Math.round(signatureConfigs.reduce((sum, config) => sum + (config.required_signature_count || 0), 0) / signatureConfigs.length)
                  : 0
                }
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
                placeholder="Search by document type, required signatures, or required roles..."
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
                  <TableHead>Document Type</TableHead>
                  <TableHead>Required Signatures</TableHead>
                  <TableHead>Required Roles</TableHead>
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
                        <div className="font-medium">{getDocumentTypeLabel(config.document_type)}</div>
                        <div className="text-sm text-muted-foreground">{config.document_type}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{config.required_signature_count || 'Not set'}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {config.required_roles && config.required_roles.length > 0
                          ? getRequiredRolesBadges(config.required_roles)
                          : <span className="text-muted-foreground">No specific roles</span>
                        }
                      </div>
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
                          <Link href={`/management/signature-configs/edit/${config.document_type}`}>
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
                      {searchTerm ? 'No signature configurations found matching your search.' : 'No signature configurations found.'}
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
              <DialogTitle>Delete Signature Configuration</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete the signature configuration for {deleteConfig && getDocumentTypeLabel(deleteConfig.document_type)}?
                This action cannot be undone.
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
