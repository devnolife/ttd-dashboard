"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ManagementLayout } from "@/components/layout/management-layout";
import {
  Users,
  Shield,
  FileText,
  Settings,
  Plus,
  ArrowRight
} from "lucide-react";
import Link from "next/link";

export default function ManagementPage() {
  const managementCards = [
    {
      title: "Penandatangan",
      description: "Kelola data penandatangan dokumen seperti dosen pembimbing, ketua prodi, dan dekan.",
      icon: Users,
      href: "/management/signers",
      actions: [
        { label: "Lihat Semua", href: "/management/signers" },
        { label: "Tambah Baru", href: "/management/signers/create" },
      ]
    },
    {
      title: "Konfigurasi Tanda Tangan",
      description: "Atur persyaratan tanda tangan untuk setiap jenis dokumen dan program studi.",
      icon: Shield,
      href: "/management/signature-configs",
      actions: [
        { label: "Lihat Semua", href: "/management/signature-configs" },
        { label: "Tambah Baru", href: "/management/signature-configs/create" },
      ]
    },
    {
      title: "Konfigurasi Dokumen",
      description: "Kelola template dokumen dan field yang diperlukan untuk setiap jenis dokumen.",
      icon: FileText,
      href: "/management/document-configs",
      actions: [
        { label: "Lihat Semua", href: "/management/document-configs" },
        { label: "Tambah Baru", href: "/management/document-configs/create" },
      ]
    },
  ];

  return (
    <ManagementLayout>
      <div className="space-y-6">
        {/* Overview Cards */}
        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
          {managementCards.map((card) => (
            <Card key={card.title} className="relative">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <card.icon className="h-5 w-5" />
                  {card.title}
                </CardTitle>
                <CardDescription>
                  {card.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-2">
                  {card.actions.map((action) => (
                    <Button
                      key={action.label}
                      asChild
                      variant={action.label === "Tambah Baru" ? "default" : "outline"}
                      size="sm"
                    >
                      <Link href={action.href} className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          {action.label === "Tambah Baru" && <Plus className="h-4 w-4" />}
                          {action.label}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Aksi Cepat
            </CardTitle>
            <CardDescription>
              Akses fitur manajemen yang sering digunakan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Button asChild variant="outline">
                <Link href="/management/signers/create">
                  <Users className="h-4 w-4 mr-2" />
                  Tambah Penandatangan
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/management/signature-configs/create">
                  <Shield className="h-4 w-4 mr-2" />
                  Atur Konfigurasi
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/management/document-configs/create">
                  <FileText className="h-4 w-4 mr-2" />
                  Buat Template
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/documents">
                  <ArrowRight className="h-4 w-4 mr-2" />
                  Kembali ke Dokumen
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Information */}
        <Card>
          <CardHeader>
            <CardTitle>Panduan Manajemen</CardTitle>
            <CardDescription>
              Tips penggunaan fitur manajemen sistem
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">Penandatangan:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Tambahkan dosen pembimbing, ketua prodi, dan pejabat yang berwenang menandatangani</li>
                <li>Pastikan setiap penandatangan memiliki role yang sesuai dengan tanggung jawabnya</li>
                <li>Data penandatangan akan digunakan untuk konfigurasi tanda tangan dokumen</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Konfigurasi Tanda Tangan:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Tentukan berapa banyak tanda tangan yang diperlukan untuk setiap jenis dokumen</li>
                <li>Atur role yang harus menandatangani (misalnya: dosen pembimbing + ketua prodi)</li>
                <li>Konfigurasi ini berlaku untuk semua dokumen dengan jenis yang sama</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Konfigurasi Dokumen:</h4>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Upload template dokumen untuk setiap jenis dan program studi</li>
                <li>Tentukan field data yang diperlukan untuk mengisi dokumen</li>
                <li>Field yang dibuat akan muncul dalam form pembuatan dokumen</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </ManagementLayout>
  );
}
