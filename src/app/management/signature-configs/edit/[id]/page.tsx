'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { toast } from 'sonner'
import managementAPI from '@/lib/api/management'
import { DOCUMENT_TYPES, ROLE_OPTIONS, getDocumentTypeLabel, getRoleLabel } from '@/types/constants'
import { ManagementLayout } from '@/components/layout/management-layout'
import { SignatureConfig } from '@/types/api'
import Link from 'next/link'

const signatureConfigSchema = z.object({
  document_type: z.string().min(1, 'Document type is required'),
  required_signature_count: z.number().min(1, 'At least 1 signature is required'),
  required_roles: z.array(z.string()).min(1, 'At least one role is required'),
  description: z.string().optional()
})

type SignatureConfigFormData = z.infer<typeof signatureConfigSchema>

export default function EditSignatureConfigPage() {
  const router = useRouter()
  const params = useParams()
  const configType = params.id as string

  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [config, setConfig] = useState<SignatureConfig | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isDirty }
  } = useForm<SignatureConfigFormData>({
    resolver: zodResolver(signatureConfigSchema),
    defaultValues: {
      required_roles: []
    }
  })

  // Load existing config
  useEffect(() => {
    const loadConfig = async () => {
      try {
        setInitialLoading(true)
        const response = await managementAPI.getSignatureConfig(configType)

        if (response.success && response.data) {
          const configData = response.data
          setConfig(configData)
          setSelectedRoles(configData.required_roles)

          // Reset form with loaded data
          reset({
            document_type: configData.document_type,
            required_signature_count: configData.required_signature_count,
            required_roles: configData.required_roles,
            description: configData.description || ''
          })
        } else {
          toast.error('Gagal memuat konfigurasi')
          router.push('/management/signature-configs')
        }
      } catch (error) {
        console.error('Failed to load config:', error)
        toast.error('Gagal memuat konfigurasi')
        router.push('/management/signature-configs')
      } finally {
        setInitialLoading(false)
      }
    }

    if (configType) {
      loadConfig()
    }
  }, [configType, reset, router])

  const onSubmit = async (data: SignatureConfigFormData) => {
    setLoading(true)
    try {
      const response = await managementAPI.updateSignatureConfig(configType, {
        required_signature_count: data.required_signature_count,
        required_roles: data.required_roles,
        description: data.description
      })

      if (response.success) {
        toast.success('Konfigurasi berhasil diperbarui')
        router.push('/management/signature-configs')
      } else {
        toast.error(response.error || 'Gagal memperbarui konfigurasi')
      }
    } catch (error: any) {
      console.error('Update config error:', error)
      toast.error(error.response?.data?.error || 'Gagal memperbarui konfigurasi')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Apakah Anda yakin ingin menghapus konfigurasi ini?')) {
      return
    }

    setLoading(true)
    try {
      const response = await managementAPI.deleteSignatureConfig(configType)

      if (response.success) {
        toast.success('Konfigurasi berhasil dihapus')
        router.push('/management/signature-configs')
      } else {
        toast.error(response.error || 'Gagal menghapus konfigurasi')
      }
    } catch (error: any) {
      console.error('Delete config error:', error)
      toast.error(error.response?.data?.error || 'Gagal menghapus konfigurasi')
    } finally {
      setLoading(false)
    }
  }

  const handleRoleChange = (role: string, checked: boolean) => {
    let newRoles: string[]
    if (checked) {
      newRoles = [...selectedRoles, role]
    } else {
      newRoles = selectedRoles.filter(r => r !== role)
    }
    setSelectedRoles(newRoles)
    setValue('required_roles', newRoles, { shouldDirty: true })
  }

  if (initialLoading) {
    return (
      <ManagementLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center space-y-4">
            <LoadingSpinner size="lg" />
            <p className="text-muted-foreground">Memuat konfigurasi...</p>
          </div>
        </div>
      </ManagementLayout>
    )
  }

  if (!config) {
    return (
      <ManagementLayout>
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Konfigurasi tidak ditemukan</h1>
          <Button asChild>
            <Link href="/management/signature-configs">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali
            </Link>
          </Button>
        </div>
      </ManagementLayout>
    )
  }

  return (
    <ManagementLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Modern Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-8 border border-amber-200/50 dark:border-amber-700/50">
          <div className="relative z-10 flex items-center gap-6">
            <Button asChild variant="outline" size="lg" className="border-amber-200 hover:border-amber-400 bg-white/80 backdrop-blur-sm">
              <Link href="/management/signature-configs">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Kembali ke Daftar
              </Link>
            </Button>
            <div className="space-y-2">
              <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-amber-700 to-orange-700 dark:from-amber-300 dark:to-orange-300 bg-clip-text text-transparent">
                Edit Konfigurasi Tanda Tangan
              </h1>
              <p className="text-amber-600 dark:text-amber-300 text-lg">
                Perbarui pengaturan tanda tangan untuk {getDocumentTypeLabel(config.document_type)}
              </p>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl"></div>
        </div>

        {/* Edit Form */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="pb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
                  <Save className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl text-slate-800">Edit Konfigurasi</CardTitle>
                  <p className="text-slate-600">
                    Ubah pengaturan tanda tangan yang diperlukan
                  </p>
                </div>
              </div>
              <Button
                onClick={handleDelete}
                variant="destructive"
                size="sm"
                disabled={loading}
                className="ml-4"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Hapus
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* Document Type (Read-only) */}
              <div className="space-y-3">
                <Label className="text-sm font-semibold text-slate-700">Jenis Dokumen</Label>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="px-3 py-1">
                      {config.document_type}
                    </Badge>
                    <span className="text-slate-600">{getDocumentTypeLabel(config.document_type)}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Jenis dokumen tidak dapat diubah setelah dibuat
                  </p>
                </div>
              </div>

              {/* Required Signature Count */}
              <div className="space-y-3">
                <Label htmlFor="required_signature_count" className="text-sm font-semibold text-slate-700">
                  Jumlah Tanda Tangan yang Diperlukan
                </Label>
                <Input
                  id="required_signature_count"
                  type="number"
                  min="1"
                  max="10"
                  placeholder="Masukkan jumlah tanda tangan"
                  className="border-slate-200 focus:border-amber-400 focus:ring-amber-400/20 rounded-xl"
                  {...register('required_signature_count', { valueAsNumber: true })}
                />
                {errors.required_signature_count && (
                  <p className="text-red-500 text-sm">{errors.required_signature_count.message}</p>
                )}
              </div>

              {/* Required Roles */}
              <div className="space-y-4">
                <Label className="text-sm font-semibold text-slate-700">
                  Role yang Diperlukan untuk Menandatangani
                </Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  {ROLE_OPTIONS.map((role) => (
                    <div key={role} className="flex items-center space-x-2">
                      <Checkbox
                        id={`role-${role}`}
                        checked={selectedRoles.includes(role)}
                        onCheckedChange={(checked) => handleRoleChange(role, checked as boolean)}
                        aria-label={`Role ${getRoleLabel(role)}`}
                      />
                      <Label
                        htmlFor={`role-${role}`}
                        className="text-sm font-medium text-slate-700 cursor-pointer"
                      >
                        {getRoleLabel(role)}
                      </Label>
                    </div>
                  ))}
                </div>

                {selectedRoles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm text-slate-600">Role yang dipilih:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedRoles.map((role) => (
                        <Badge key={role} variant="default" className="px-3 py-1">
                          {getRoleLabel(role)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {errors.required_roles && (
                  <p className="text-red-500 text-sm">{errors.required_roles.message}</p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-3">
                <Label htmlFor="description" className="text-sm font-semibold text-slate-700">
                  Deskripsi (Opsional)
                </Label>
                <Textarea
                  id="description"
                  placeholder="Masukkan deskripsi konfigurasi..."
                  rows={3}
                  className="border-slate-200 focus:border-amber-400 focus:ring-amber-400/20 rounded-xl"
                  {...register('description')}
                />
              </div>

              {/* Submit Button */}
              <div className="flex justify-end gap-4 pt-8 border-t border-slate-200">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => router.back()}
                  className="border-slate-300 hover:border-slate-400"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={loading || !isDirty}
                  size="lg"
                  className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 min-w-[160px]"
                >
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="h-5 w-5 mr-2" />
                      Simpan Perubahan
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  )
}
