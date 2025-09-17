'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { toast } from 'sonner'
import managementAPI from '@/lib/api/management'
import { DOCUMENT_TYPES, PRODI_OPTIONS, FIELD_TYPES, getDocumentTypeLabel, getProdiLabel } from '@/types/constants'
import { ManagementLayout } from '@/components/layout/management-layout'
import Link from 'next/link'

const fieldSchema = z.object({
  field_name: z.string().min(1, 'Field name is required'),
  field_type: z.enum(['text', 'number', 'date', 'email', 'select', 'textarea']),
  is_required: z.boolean(),
  default_value: z.string().optional(),
  validation_rules: z.string().optional(),
  field_options: z.array(z.string()).optional()
})

const documentConfigSchema = z.object({
  type: z.string().min(1, 'Document type is required'),
  prodi: z.string().min(1, 'Program studi is required'),
  template_path: z.string().min(1, 'Template path is required'),
  description: z.string().optional(),
  fields: z.array(fieldSchema).min(1, 'At least one field is required')
})

type DocumentConfigFormData = z.infer<typeof documentConfigSchema>

export default function CreateDocumentConfigPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors }
  } = useForm<DocumentConfigFormData>({
    resolver: zodResolver(documentConfigSchema),
    defaultValues: {
      fields: [{ field_name: '', field_type: 'text', is_required: true }]
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'fields'
  })

  const onSubmit = async (data: DocumentConfigFormData) => {
    setLoading(true)
    try {
      await managementAPI.createDocumentConfig(data)
      toast.success('Document configuration created successfully')
      router.push('/management/document-configs')
    } catch (error) {
      toast.error('Failed to create document configuration')
    } finally {
      setLoading(false)
    }
  }

  const addField = () => {
    append({ field_name: '', field_type: 'text', is_required: true })
  }

  const getFieldTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      text: 'Text',
      number: 'Number',
      date: 'Date',
      email: 'Email',
      select: 'Select',
      textarea: 'Textarea'
    }
    return labels[type] || type
  }

  return (
    <ManagementLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/management/document-configs">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Create Document Configuration</h1>
            <p className="text-muted-foreground">Set up template and field configuration for document types</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Document Type */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="type">Document Type</Label>
                  <Select onValueChange={(value) => setValue('type', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select document type" />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {getDocumentTypeLabel(type)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.type && (
                    <p className="text-sm text-destructive">{errors.type.message}</p>
                  )}
                </div>

                {/* Program Studi */}
                <div className="space-y-2">
                  <Label htmlFor="prodi">Program Studi</Label>
                  <Select onValueChange={(value) => setValue('prodi', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select program studi" />
                    </SelectTrigger>
                    <SelectContent>
                      {PRODI_OPTIONS.map((prodi) => (
                        <SelectItem key={prodi} value={prodi}>
                          {getProdiLabel(prodi)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.prodi && (
                    <p className="text-sm text-destructive">{errors.prodi.message}</p>
                  )}
                </div>
              </div>

              {/* Template Path */}
              <div className="space-y-2">
                <Label htmlFor="template_path">Template Path</Label>
                <Input
                  id="template_path"
                  {...register('template_path')}
                  placeholder="e.g., /templates/skripsi_template.pdf"
                />
                {errors.template_path && (
                  <p className="text-sm text-destructive">{errors.template_path.message}</p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  {...register('description')}
                  placeholder="Enter description for this configuration"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Fields Configuration */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Fields Configuration</CardTitle>
                <Button type="button" onClick={addField} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Field
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <Card key={field.id} className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium">Field {index + 1}</h4>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Field Name */}
                    <div className="space-y-2">
                      <Label>Field Name</Label>
                      <Input
                        {...register(`fields.${index}.field_name`)}
                        placeholder="e.g., student_name, title"
                      />
                      {errors.fields?.[index]?.field_name && (
                        <p className="text-sm text-destructive">
                          {errors.fields[index].field_name?.message}
                        </p>
                      )}
                    </div>

                    {/* Field Type */}
                    <div className="space-y-2">
                      <Label>Field Type</Label>
                      <Select
                        onValueChange={(value) =>
                          setValue(`fields.${index}.field_type`, value as any)
                        }
                        defaultValue={field.field_type}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FIELD_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>
                              {getFieldTypeLabel(type)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4">
                    {/* Default Value */}
                    <div className="space-y-2">
                      <Label>Default Value (Optional)</Label>
                      <Input
                        {...register(`fields.${index}.default_value`)}
                        placeholder="Default value for this field"
                      />
                    </div>

                    {/* Validation Rules */}
                    <div className="space-y-2">
                      <Label>Validation Rules (Optional)</Label>
                      <Input
                        {...register(`fields.${index}.validation_rules`)}
                        placeholder="e.g., max:100, min:1"
                      />
                    </div>
                  </div>

                  {/* Required Checkbox */}
                  <div className="flex items-center space-x-2 mt-4">
                    <Checkbox
                      id={`required-${index}`}
                      {...register(`fields.${index}.is_required`)}
                      defaultChecked={field.is_required}
                    />
                    <Label htmlFor={`required-${index}`}>
                      This field is required
                    </Label>
                  </div>
                </Card>
              ))}

              {errors.fields && (
                <p className="text-sm text-destructive">{errors.fields.message}</p>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" asChild>
              <Link href="/management/document-configs">
                Cancel
              </Link>
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Configuration'}
            </Button>
          </div>
        </form>
      </div>
    </ManagementLayout>
  )
}
