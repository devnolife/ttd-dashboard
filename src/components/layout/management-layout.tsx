"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/app-layout";
import { Users, Shield, FileText, Settings } from "lucide-react";

const managementTabs = [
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
];

interface ManagementLayoutProps {
  children: React.ReactNode;
}

export function ManagementLayout({ children }: ManagementLayoutProps) {
  const pathname = usePathname();

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manajemen</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Kelola konfigurasi sistem dan pengaturan penandatangan
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b">
          <nav className="flex space-x-8">
            {managementTabs.map((tab) => {
              const isActive = pathname === tab.href || pathname.startsWith(tab.href + '/');
              return (
                <Link
                  key={tab.name}
                  href={tab.href}
                  className={cn(
                    "flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors",
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-gray-700 hover:border-gray-300"
                  )}
                >
                  <tab.icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        {children}
      </div>
    </AppLayout>
  );
}
