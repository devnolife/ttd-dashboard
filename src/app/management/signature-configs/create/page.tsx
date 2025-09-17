'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import managementAPI from '@/lib/api/management'
import { DOCUMENT_TYPES, ROLE_OPTIONS, getDocumentTypeLabel, getRoleLabel } from '@/types/constants'
import { ManagementLayout } from '@/components/layout/management-layout'
import Link from 'next/link'

const signatureConfigSchema = z.object({
  document_type: z.string().min(1, 'Document type is required'),
  required_signature_count: z.number().min(1, 'At least 1 signature is required'),
  required_roles: z.array(z.string()).min(1, 'At least one role is required'),
  description: z.string().optional()
})

type SignatureConfigFormData = z.infer<typeof signatureConfigSchema>

export default function CreateSignatureConfigPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm<SignatureConfigFormData>({
    resolver: zodResolver(signatureConfigSchema),
    defaultValues: {
      required_roles: []
    }
  })

  const onSubmit = async (data: SignatureConfigFormData) => {
    setLoading(true)
    try {
      await managementAPI.createSignatureConfig({
        ...data,
        required_roles: selectedRoles
      })
      toast.success('Signature configuration created successfully')
      router.push('/management/signature-configs')
    } catch (error) {
      toast.error('Failed to create signature configuration')
    } finally {
      setLoading(false)
    }
  }

  const handleRoleToggle = (role: string) => {
    const updatedRoles = selectedRoles.includes(role)
      ? selectedRoles.filter(r => r !== role)
      : [...selectedRoles, role]

    setSelectedRoles(updatedRoles)
    setValue('required_roles', updatedRoles)
  }

  return (
    <ManagementLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/management/signature-configs">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Create Signature Configuration</h1>
            <p className="text-muted-foreground">Set signature requirements for document types</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Configuration Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Document Type */}
              <div className="space-y-2">
                <Label htmlFor="document_type">Document Type</Label>
                <Select onValueChange={(value) => setValue('document_type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select document type" />
                  </SelectTrigger>
                  <SelectContent>
                    {DOCUMENT_TYPES.map((key) => (
                      <SelectItem key={key} value={key}>
                        {getDocumentTypeLabel(key)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.document_type && (
                  <p className="text-sm text-destructive">{errors.document_type.message}</p>
                )}
              </div>

              {/* Required Signature Count */}
              <div className="space-y-2">
                <Label htmlFor="required_signature_count">Required Signature Count</Label>
                <Input
                  id="required_signature_count"
                  type="number"
                  min="1"
                  {...register('required_signature_count', {
                    valueAsNumber: true
                  })}
                  placeholder="Enter minimum number of signatures required"
                />
                {errors.required_signature_count && (
                  <p className="text-sm text-destructive">{errors.required_signature_count.message}</p>
                )}
              </div>

              {/* Required Roles */}
              <div className="space-y-4">
                <Label>Required Roles</Label>
                <p className="text-sm text-muted-foreground">
                  Select which roles are required to sign this document type
                </p>

                <div className="grid grid-cols-2 gap-4">
                  {ROLE_OPTIONS.map((key) => (
                    <div key={key} className="flex items-center space-x-2">
                      <Checkbox
                        id={key}
                        checked={selectedRoles.includes(key)}
                        onCheckedChange={() => handleRoleToggle(key)}
                      />
                      <Label htmlFor={key} className="text-sm">
                        {getRoleLabel(key)}
                      </Label>
                    </div>
                  ))}
                </div>

                {selectedRoles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedRoles.map((role) => (
                      <Badge key={role} variant="secondary">
                        {getRoleLabel(role)}
                      </Badge>
                    ))}
                  </div>
                )}

                {errors.required_roles && (
                  <p className="text-sm text-destructive">{errors.required_roles.message}</p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  {...register('description')}
                  placeholder="Enter additional details about this configuration"
                  rows={3}
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" asChild>
                  <Link href="/management/signature-configs">
                    Cancel
                  </Link>
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Configuration'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  )
}
