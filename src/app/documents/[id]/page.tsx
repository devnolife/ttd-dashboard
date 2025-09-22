'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Download, Eye, Share2, Shield, CheckCircle, Clock, Users, FileText, Calendar, QrCode } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { AppLayout } from '@/components/layout/app-layout'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api'
import { Document } from '@/types/api'
import { formatDate, getStatusBadgeVariant, getDocumentTypeLabel, getProdiLabel, getRoleLabel } from '@/types/constants'
import Link from 'next/link'

interface ExtendedDocument extends Document {
  signatures?: {
    id: string
    signer: {
      id: string
      name: string
      role: string
      nip: string
      email?: string
    }
    signature_data: string
    signed_at: string
    signature_metadata?: any
  }[]
}

export default function DocumentDetailPage() {
  const router = useRouter()
  const params = useParams()
  const documentId = params.id as string

  const [loading, setLoading] = useState(true)
  const [document, setDocument] = useState<ExtendedDocument | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [downloadLoading, setDownloadLoading] = useState(false)

  useEffect(() => {
    if (documentId) {
      loadDocument()
    }
  }, [documentId])

  const loadDocument = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await apiClient.getDocument(documentId)

      if (response.success && response.data) {
        setDocument(response.data as ExtendedDocument)
      } else {
        throw new Error(response.error || 'Failed to load document')
      }
    } catch (error) {
      console.error('Failed to load document:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to load document'
      setError(errorMessage)
      toast.error('Gagal memuat detail dokumen')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!document) return

    try {
      setDownloadLoading(true)
      const blob = await apiClient.downloadDocument(document.id)
      const url = window.URL.createObjectURL(blob)
      const a = window.document.createElement('a')
      a.href = url
      a.download = `${document.judul?.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'document'}.docx`
      window.document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      window.document.body.removeChild(a)
      toast.success('Dokumen berhasil diunduh')
    } catch (error) {
      console.error('Failed to download document:', error)
      toast.error('Gagal mengunduh dokumen')
    } finally {
      setDownloadLoading(false)
    }
  }

  const handleShare = () => {
    const url = window.location.href
    if (navigator.share) {
      navigator.share({
        title: document?.judul || 'Document',
        text: `Detail dokumen: ${document?.judul}`,
        url: url,
      })
    } else {
      navigator.clipboard.writeText(url)
      toast.success('Link berhasil disalin ke clipboard')
    }
  }

  const handleVerify = () => {
    if (document?.id) {
      router.push(`/verify?id=${document.id}`)
    }
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center space-y-4">
            <LoadingSpinner size="lg" />
            <p className="text-muted-foreground">Memuat detail dokumen...</p>
          </div>
        </div>
      </AppLayout>
    )
  }

  if (error || !document) {
    return (
      <AppLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <FileText className="h-8 w-8 text-red-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Dokumen Tidak Ditemukan
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2">
                {error || 'Dokumen yang Anda cari tidak dapat ditemukan atau telah dihapus.'}
              </p>
            </div>
            <div className="flex gap-4 justify-center">
              <Button asChild variant="outline">
                <Link href="/documents">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Kembali ke Daftar
                </Link>
              </Button>
              <Button onClick={loadDocument}>
                Coba Lagi
              </Button>
            </div>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Modern Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-8 border border-indigo-200/50 dark:border-indigo-700/50">
          <div className="relative z-10 flex items-start justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Button asChild variant="outline" size="lg" className="border-indigo-200 hover:border-indigo-400 bg-white/80 backdrop-blur-sm">
                  <Link href="/documents">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Kembali ke Dokumen
                  </Link>
                </Button>
                <Badge
                  variant={getStatusBadgeVariant(document.status)}
                  className="px-4 py-2 text-sm font-medium"
                >
                  {document.status === 'signed' ? '✅ Ditandatangani' :
                    document.status === 'pending' ? '⏳ Pending' : '📋 ' + document.status}
                </Badge>
              </div>

              <div className="space-y-2">
                <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-700 to-purple-700 dark:from-indigo-300 dark:to-purple-300 bg-clip-text text-transparent">
                  {document.judul || 'Detail Dokumen'}
                </h1>
                <p className="text-indigo-600 dark:text-indigo-300 text-lg">
                  {getDocumentTypeLabel(document.type)} • {getProdiLabel(document.prodi)}
                </p>
              </div>

              <div className="flex items-center gap-6 text-sm text-indigo-600 dark:text-indigo-400">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Dibuat: {formatDate(document.created_at)}</span>
                </div>
                {document.signed_at && (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    <span>Selesai: {formatDate(document.signed_at)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button onClick={handleShare} variant="outline" size="lg">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button onClick={handleVerify} variant="outline" size="lg">
                <Shield className="h-4 w-4 mr-2" />
                Verifikasi
              </Button>
              {document.status === 'signed' && (
                <Button
                  onClick={handleDownload}
                  disabled={downloadLoading}
                  size="lg"
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                >
                  {downloadLoading ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Downloading...
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl"></div>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Document Information */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <FileText className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-xl text-slate-800">Informasi Dokumen</CardTitle>
                    <p className="text-slate-600">Detail lengkap dokumen digital</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-500">Nama Mahasiswa</label>
                      <p className="text-lg font-semibold text-slate-900">{document.nama_mahasiswa}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-500">NIM</label>
                      <p className="text-lg font-semibold text-slate-900">{document.nim}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-500">Program Studi</label>
                      <p className="text-lg font-semibold text-slate-900">{getProdiLabel(document.prodi)}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-slate-500">Jenis Dokumen</label>
                      <p className="text-lg font-semibold text-slate-900">{getDocumentTypeLabel(document.type)}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-500">Document ID</label>
                      <p className="font-mono text-sm bg-slate-100 px-3 py-2 rounded-lg">{document.id}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-500">Status</label>
                      <div className="flex items-center gap-2">
                        {document.status === 'signed' ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <Clock className="h-5 w-5 text-amber-500" />
                        )}
                        <span className="font-semibold">
                          {document.status === 'signed' ? 'Telah Ditandatangani' : 'Menunggu Tanda Tangan'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {document.judul && (
                  <div className="pt-4 border-t border-slate-200">
                    <label className="text-sm font-medium text-slate-500">Judul Dokumen</label>
                    <p className="text-lg text-slate-900 mt-1">{document.judul}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Signatures */}
            {document.signatures && document.signatures.length > 0 && (
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                      <Users className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl text-slate-800">Tanda Tangan Digital</CardTitle>
                      <p className="text-slate-600">
                        {document.signatures.length} dari {document.signatures.length} tanda tangan
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {document.signatures.map((signature, index) => (
                      <div
                        key={signature.id}
                        className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                            <CheckCircle className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-900">{signature.signer.name}</h4>
                            <p className="text-sm text-slate-600">
                              {getRoleLabel(signature.signer.role)} • NIP: {signature.signer.nip}
                            </p>
                            {signature.signer.email && (
                              <p className="text-xs text-slate-500">{signature.signer.email}</p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-900">
                            Ditandatangani
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatDate(signature.signed_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* QR Code */}
            {document.qr_code && (
              <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                      <QrCode className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg text-slate-800">QR Code</CardTitle>
                      <p className="text-slate-600 text-sm">Untuk verifikasi cepat</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="bg-white p-4 rounded-xl border-2 border-slate-200 inline-block">
                    <img
                      src={`data:image/png;base64,${document.qr_code}`}
                      alt="QR Code"
                      className="w-32 h-32 mx-auto"
                    />
                  </div>
                  <p className="text-xs text-slate-500 mt-3">
                    Scan untuk verifikasi dokumen
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg text-slate-800">Aksi Cepat</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button onClick={handleVerify} className="w-full" variant="outline">
                  <Shield className="h-4 w-4 mr-2" />
                  Verifikasi Dokumen
                </Button>
                <Button onClick={handleShare} className="w-full" variant="outline">
                  <Share2 className="h-4 w-4 mr-2" />
                  Bagikan Link
                </Button>
                {document.status === 'signed' && (
                  <Button
                    onClick={handleDownload}
                    disabled={downloadLoading}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                  >
                    {downloadLoading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Downloading...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Download DOCX
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Document Metadata */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg text-slate-800">Metadata</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Dibuat:</span>
                  <span className="font-medium">{formatDate(document.created_at)}</span>
                </div>
                {document.signed_at && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Ditandatangani:</span>
                    <span className="font-medium">{formatDate(document.signed_at)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Jenis:</span>
                  <span className="font-medium">{document.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Program Studi:</span>
                  <span className="font-medium">{document.prodi}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
