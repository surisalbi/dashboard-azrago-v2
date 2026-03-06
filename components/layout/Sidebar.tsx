// components/layout/Sidebar.tsx

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { BarChart4, FlaskRoundIcon, Users, X } from 'lucide-react';

import {
  Database,
  Truck,
  CreditCard,
  FileBarChart,
  UserPlus,
  MessageSquare,
  FileSpreadsheet,
  FileCheck,
  BadgeDollarSign,
  CheckCircle,
  BarChart3,
} from 'lucide-react';
import Image from 'next/image';

interface SidebarProps {
  role: string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

export default function Sidebar({ role, open, setOpen }: SidebarProps) {
  const pathname = usePathname();

  const ownerMenus = [
    {
      href: '/dashboard/owner/dashboard',
      name: 'Dashboard',
      icon: FileBarChart,
    },
    {
      href: '/dashboard/owner/approval-payment',
      name: 'Approval Payment',
      icon: CreditCard,
    },
    {
      href: '/dashboard/owner/approval-invoice',
      name: 'Approval Invoice',
      icon: FileCheck,
    },
    {
      href: '/dashboard/owner/approval-rundown',
      name: 'Approval Rundown',
      icon: FlaskRoundIcon,
    },
    {
      href: '/dashboard/owner/finance-report',
      name: 'Finance Report',
      icon: BarChart3,
    },
    {
      href: '/dashboard/owner/team-performance',
      name: 'Team Performance',
      icon: Users,
    },
  ];

  const adminMenus = [
    {
      href: '/dashboard/admin/dashboard',
      name: 'Dashboard',
      icon: FileBarChart,
    },
    { href: '/dashboard/admin/vendor', name: 'Data Vendor', icon: Database },
    { href: '/dashboard/admin/operasional', name: 'Operasional', icon: Truck },
    { href: '/dashboard/admin/keuangan', name: 'Keuangan', icon: CreditCard },
    {
      href: '/dashboard/admin/invoice',
      name: 'Invoice',
      icon: CheckCircle,
    },
  ];

  const salesMenus = [
    { href: '/dashboard/sales/dashboard', name: 'Dashboard', icon: FileBarChart },
    { href: '/dashboard/sales/leads', name: 'Leads', icon: UserPlus },
    { href: '/dashboard/sales/inquiry', name: 'Inquiry', icon: MessageSquare },
    { href: '/dashboard/sales/assignment-inquiry', name: 'Assignment Inquiry', icon: FileCheck },
    { href: '/dashboard/sales/komisi', name: 'Komisi', icon: BadgeDollarSign },
  ];

  const consultantMenus = [
    {
      href: '/dashboard/consultant/dashboard',
      name: 'Dashboard',
      icon: FileBarChart,
    },
    {
      href: '/dashboard/consultant/costing',
      name: 'Costing',
      icon: MessageSquare,
    },
    {
      href: '/dashboard/consultant/rundown',
      name: 'Rundown',
      icon: FileSpreadsheet,
    },
    {
      href: '/dashboard/consultant/assignmentInvoice',
      name: 'Assignment Invoice',
      icon: BarChart3,
    },
    {
      href: '/dashboard/consultant/assignmentRundown',
      name: 'Assignment Rundown',
      icon: BarChart4,
    },
  ];

  const dashboardByRole: Record<string, string> = {
    admin: '/dashboard/admin/dashboard',
    sales: '/dashboard/sales/dashboard',
    consultant: '/dashboard/consultant/dashboard',
    owner: '/dashboard/owner/dashboard',
  };

  const dashboardHref = dashboardByRole[role] ?? '/login';

  const menus =
    role === 'admin'
      ? adminMenus
      : role === 'sales'
        ? salesMenus
        : role === 'consultant'
          ? consultantMenus
          : role === 'owner'
            ? ownerMenus
            : [];

  return (
    <>
      {/* Overlay untuk mobile */}
      {open && (
        <div className="fixed inset-0 bg-black/40 z-40 sm:hidden" onClick={() => setOpen(false)} />
      )}

      <aside
        className={cn(
          'fixed sm:static z-50 h-full bg-white border-r shadow-[2px_0_6px_rgba(0,0,0,0.06)] flex flex-col w-64 transition-transform duration-300',
          open ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'
        )}
      >
        {/* HEADER SIDEBAR */}
        <div className="h-[76px] border-b flex shadow-sm items-center px-6 justify-between overflow-hidden">
          <Link href={dashboardHref} onClick={() => setOpen(false)}>
            <div className="relative w-48 h-40">
              <Image
                src="/logo/azrago.png"
                alt="Logo"
                fill
                className="object-contain cursor-pointer"
                priority
              />
            </div>
          </Link>

          {/* Tombol close hanya di mobile */}
          <button onClick={() => setOpen(false)} className="text-gray-600 sm:hidden">
            <X size={20} />
          </button>
        </div>

        {/* MENU LIST */}
        <nav className="flex-1 p-3 space-y-2">
          {menus.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              onClick={() => setOpen(false)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition',
                pathname === m.href
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-gray-700 hover:bg-gray-100'
              )}
            >
              <m.icon className="w-5 h-5" />
              {/* Nama menu disembunyikan di mobile */}
              <span>{m.name}</span>
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
