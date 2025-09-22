"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Menu,
  Home,
  FileText,
  Users,
  Settings,
  BarChart3,
  QrCode,
  Shield,
  Bell,
  Search,
  User,
  LogOut
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50/30">
      {/* Modern Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Title */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gradient">TTD EdDSA</h1>
                  <p className="text-xs text-gray-500">Digital Signature System</p>
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari dokumen atau pengguna..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-100/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                />
              </div>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative rounded-xl">
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
              </Button>

              {/* Profile */}
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">Admin</p>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
              </div>

              {/* Logout */}
              <Button variant="ghost" size="icon" className="rounded-xl">
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Quick Actions Bar */}
      <div className="bg-white/60 backdrop-blur-xl border-b border-gray-200/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-2">
              <Home className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-600">Dashboard</span>
            </div>
            <div className="flex items-center space-x-3">
              <Link href="/documents/create">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg border-gray-200 hover:shadow-sm"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Buat Dokumen</span>
                </Button>
              </Link>
              <Link href="/verify">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg border-gray-200 hover:shadow-sm"
                >
                  <QrCode className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Verifikasi QR</span>
                </Button>
              </Link>
              <Link href="/statistics">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg border-gray-200 hover:shadow-sm"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Statistik</span>
                </Button>
              </Link>
              <Link href="/management">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg border-gray-200 hover:shadow-sm"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Manajemen</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white/50 backdrop-blur-xl border-t border-gray-200/50 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <p className="text-sm text-gray-600">
                © 2024 TTD EdDSA. All rights reserved.
              </p>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span>🔒 Secured with EdDSA Cryptography</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
