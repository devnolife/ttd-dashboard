"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import {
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
  LogOut,
  FileType,
  Plus,
  ChevronDown
} from "lucide-react";
import { ApiStatus } from "@/components/api-status";

const quickActions = [
  {
    name: "Dashboard",
    href: "/",
    icon: Home,
    description: "Beranda",
    shortName: "Home"
  },
  {
    name: "Dokumen",
    href: "/documents",
    icon: FileText,
    description: "Semua dokumen",
    shortName: "Docs"
  },
  {
    name: "Buat",
    href: "/documents/create",
    icon: Plus,
    description: "Dokumen baru",
    shortName: "Create"
  },
  {
    name: "QR Scan",
    href: "/verify",
    icon: QrCode,
    description: "Verifikasi",
    shortName: "Scan"
  },
  {
    name: "Stats",
    href: "/statistics",
    icon: BarChart3,
    description: "Statistik",
    shortName: "Stats"
  },
  {
    name: "Admin",
    href: "/management",
    icon: Settings,
    description: "Manajemen",
    shortName: "Admin",
    children: [
      {
        name: "Template",
        href: "/templates",
        icon: FileText,
        description: "Upload template"
      },
      {
        name: "Jenis Dokumen",
        href: "/management/document-types",
        icon: FileType,
        description: "Kelola jenis dokumen"
      }
    ]
  }
];

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname();

  // Get current page title based on pathname
  const getCurrentPageTitle = () => {
    if (pathname === "/") return "Dashboard";
    if (pathname.startsWith("/documents/create")) return "Buat Dokumen";
    if (pathname.startsWith("/documents")) return "Dokumen";
    if (pathname.startsWith("/verify")) return "Verifikasi QR";
    if (pathname.startsWith("/statistics")) return "Statistik";
    if (pathname.startsWith("/management/document-types")) return "Jenis Dokumen";
    if (pathname.startsWith("/management")) return "Manajemen";
    if (pathname.startsWith("/templates")) return "Template";
    return "TTD EdDSA";
  };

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
              {/* API Status */}
              <ApiStatus className="hidden md:flex" />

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
              <span className="text-sm text-gray-600">{getCurrentPageTitle()}</span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              {quickActions.filter(action => !action.children).map((action) => {
                const isActive = pathname === action.href || pathname.startsWith(action.href + '/');

                return (
                  <Link key={action.name} href={action.href}>
                    <Button
                      variant={isActive ? "default" : "outline"}
                      size="sm"
                      className={cn(
                        "rounded-lg transition-all whitespace-nowrap flex-shrink-0",
                        isActive
                          ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg"
                          : "border-gray-200 hover:shadow-sm hover:border-purple-300"
                      )}
                    >
                      <action.icon className="h-4 w-4" />
                      <span className="ml-1.5 hidden sm:inline">{action.shortName || action.name}</span>
                      <span className="ml-1.5 sm:hidden">{action.shortName || action.name.slice(0, 4)}</span>
                    </Button>
                  </Link>
                );
              })}

              {/* Admin Dropdown Menu */}
              {quickActions.filter(action => action.children).map((action) => {
                const isActive = pathname === action.href ||
                  pathname.startsWith(action.href + '/') ||
                  (action.children && action.children.some(child => pathname === child.href || pathname.startsWith(child.href + '/')));

                return (
                  <DropdownMenu key={action.name}>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant={isActive ? "default" : "outline"}
                        size="sm"
                        className={cn(
                          "rounded-lg transition-all whitespace-nowrap flex-shrink-0",
                          isActive
                            ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg"
                            : "border-gray-200 hover:shadow-sm hover:border-purple-300"
                        )}
                      >
                        <action.icon className="h-4 w-4" />
                        <span className="ml-1.5 hidden sm:inline">{action.shortName || action.name}</span>
                        <span className="ml-1.5 sm:hidden">{action.shortName || action.name.slice(0, 4)}</span>
                        <ChevronDown className="h-3 w-3 ml-1" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <Link href={action.href}>
                        <DropdownMenuItem className="cursor-pointer">
                          <action.icon className="h-4 w-4 mr-2" />
                          {action.description}
                        </DropdownMenuItem>
                      </Link>
                      <DropdownMenuSeparator />
                      {action.children?.map((child) => (
                        <Link key={child.href} href={child.href}>
                          <DropdownMenuItem className="cursor-pointer">
                            <child.icon className="h-4 w-4 mr-2" />
                            {child.name}
                          </DropdownMenuItem>
                        </Link>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                );
              })}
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
