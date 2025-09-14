'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, Users, Car, Calendar, DollarSign, Settings, Bell, Activity, Brain, LogOut, UserCheck, Upload, Database } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useState } from 'react';

const adminMenuItems = [
  { id: 'dashboard', label: 'Dashboard', href: '/admin', icon: Activity, color: 'text-blue-600' },
  { id: 'users', label: 'User Management', href: '/admin/users', icon: Users, color: 'text-green-600' },
  { id: 'clients', label: 'Clients Management', href: '/admin/clients', icon: UserCheck, color: 'text-indigo-600' },
  { id: 'bookings', label: 'Booking Management', href: '/admin/bookings', icon: Calendar, color: 'text-purple-600' },
  { 
    id: 'cars', 
    label: 'Car Management', 
    href: '/admin/cars', 
    icon: Car, 
    color: 'text-orange-600',
    submenu: [
      { id: 'cars-list', label: 'View Cars', href: '/admin/cars', icon: Database },
      { id: 'cars-import', label: 'Import Fleet', href: '/admin/cars/import', icon: Upload }
    ]
  },
  { id: 'payments', label: 'Payment Management', href: '/admin/payments', icon: DollarSign, color: 'text-yellow-600' },
  { id: 'notifications', label: 'Notifications', href: '/admin/notifications', icon: Bell, color: 'text-red-600' },
  { id: 'settings', label: 'System Settings', href: '/admin/settings', icon: Settings, color: 'text-gray-600' },
];

export function AdminNavigation() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['cars']); // Default expand cars menu

  const isActivePath = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      {/* Admin Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">Admin Portal</h2>
            <p className="text-xs text-gray-600">AI Management System</p>
          </div>
        </div>
        
        {/* Admin User Info */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">
                {user?.firstName?.charAt(0) || 'A'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-blue-600">
                {user?.role === 'ADMIN' ? 'Administrator' : 'Moderator'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {adminMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = isActivePath(item.href);
          const hasSubmenu = item.submenu && item.submenu.length > 0;
          const isExpanded = expandedMenus.includes(item.id);
          
          return (
            <div key={item.id}>
              {hasSubmenu ? (
                <>
                  <button
                    onClick={() => {
                      setExpandedMenus(prev => 
                        prev.includes(item.id) 
                          ? prev.filter(id => id !== item.id)
                          : [...prev, item.id]
                      );
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : item.color}`} />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    <svg 
                      className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {isExpanded && (
                    <div className="ml-6 mt-2 space-y-1">
                      {item.submenu!.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const subIsActive = isActivePath(subItem.href);
                        
                        return (
                          <Link
                            key={subItem.id}
                            href={subItem.href}
                            className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors text-sm ${
                              subIsActive
                                ? 'bg-orange-100 text-orange-700 border border-orange-200'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                          >
                            <SubIcon className={`h-4 w-4 ${subIsActive ? 'text-orange-600' : 'text-gray-500'}`} />
                            <span className="font-medium">{subItem.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href={item.href}
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700 border border-blue-200'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : item.color}`} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )}
            </div>
          );
        })}
      </nav>

      {/* Quick Actions */}
      <div className="p-4 border-t border-gray-200 space-y-2">
        <div className="flex items-center space-x-2 text-xs text-gray-500 mb-2">
          <Brain className="h-3 w-3" />
          <span>AI Status: Active</span>
        </div>
        
        <Link
          href="/auth/login"
          onClick={() => logout()}
          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-medium">Sign Out</span>
        </Link>
      </div>
    </div>
  );
}

export default AdminNavigation;