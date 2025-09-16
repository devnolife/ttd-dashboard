"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Menu,
  Home,
  FileText,
  Users,
  Settings,
  BarChart3,
  QrCode,
  Shield
} from "lucide-react";

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: Home,
  },
  {
    name: "Dokumen",
    href: "/documents",
    icon: FileText,
  },
  {
    name: "Verifikasi QR",
    href: "/verify",
    icon: QrCode,
  },
  {
    name: "Statistik",
    href: "/statistics",
    icon: BarChart3,
  },
  {
    name: "Manajemen",
    href: "/management",
    icon: Settings,
    children: [
      {
        name: "Penandatangan",
        href: "/management/signers",
        icon: Users,
      },
      {
        name: "Konfigurasi Tanda Tangan",
        href: "/management/signature-configs",
        icon: Shield,
      },
      {
        name: "Konfigurasi Dokumen",
        href: "/management/document-configs",
        icon: FileText,
      },
    ]
  },
];

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  const NavItems = ({ mobile = false }: { mobile?: boolean }) => (
    <>
      {navigation.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

        if (item.children) {
          return (
            <div key={item.name} className="space-y-1">
              <div className={cn(
                "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                "text-gray-600 dark:text-gray-300"
              )}>
                <item.icon className="h-5 w-5 mr-3" />
                {item.name}
              </div>
              <div className="ml-8 space-y-1">
                {item.children.map((child) => {
                  const childIsActive = pathname === child.href || pathname.startsWith(child.href + '/');
                  return (
                    <Link
                      key={child.name}
                      href={child.href}
                      className={cn(
                        "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                        childIsActive
                          ? "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
                      )}
                      onClick={() => mobile && setSidebarOpen(false)}
                    >
                      <child.icon className="h-4 w-4 mr-3" />
                      {child.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        }

        return (
          <Link
            key={item.name}
            href={item.href}
            className={cn(
              "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
              isActive
                ? "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
            )}
            onClick={() => mobile && setSidebarOpen(false)}
          >
            <item.icon className="h-5 w-5 mr-3" />
            {item.name}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col">
        <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto bg-white dark:bg-gray-800 border-r dark:border-gray-700">
          <div className="flex items-center flex-shrink-0 px-4">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              TTD EdDSA
            </h1>
          </div>
          <div className="mt-8 flex-grow flex flex-col">
            <nav className="flex-1 px-3 space-y-1">
              <NavItems />
            </nav>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <div className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700">
            <div className="flex items-center justify-between px-4 py-4">
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open sidebar</span>
                </Button>
              </SheetTrigger>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white md:hidden">
                TTD EdDSA
              </h1>
              <div className="w-6 md:hidden" /> {/* Spacer for centering */}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-4 md:p-6">
            {children}
          </main>
        </div>

        <SheetContent side="left" className="w-64 p-0">
          <div className="flex flex-col h-full pt-5 pb-4 overflow-y-auto bg-white dark:bg-gray-800">
            <div className="flex items-center flex-shrink-0 px-4">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                TTD EdDSA
              </h1>
            </div>
            <div className="mt-8 flex-grow flex flex-col">
              <nav className="flex-1 px-3 space-y-1">
                <NavItems mobile />
              </nav>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
