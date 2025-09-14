"use client"

import { ScrollReveal } from "@/components/scroll-reveal"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, User, ShoppingBag, Heart, LogOut } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function UserSidebar() {
  const pathname = usePathname()

  const menuItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/profile", label: "My Profile", icon: User },
    { href: "/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/favorites", label: "My Favorite Cars", icon: Heart },
  ]

  return (
    <div className="w-80 bg-white rounded-lg shadow-lg p-6">
      <ScrollReveal className="text-center mb-8">
        <div className="relative w-24 h-24 mx-auto mb-4">
          <Image
            src="/placeholder.svg?height=96&width=96"
            alt="Monica Lucas"
            width={96}
            height={96}
            className="rounded-full border-4 border-green-500"
          />
        </div>
        <h3 className="text-xl font-bold text-gray-900">Monica Lucas</h3>
        <p className="text-gray-600">monica@rentaly.com</p>
      </ScrollReveal>

      <nav className="space-y-2">
        {menuItems.map((item, index) => {
          const Icon = item.icon
          const isActive = pathname === item.href
          return (
            <ScrollReveal key={item.href} delay={index * 100}>
              <Link
                href={item.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive ? "bg-green-500 text-white" : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            </ScrollReveal>
          )
        })}

        <ScrollReveal delay={400}>
          <Button variant="ghost" className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50">
            <LogOut className="h-5 w-5 mr-3" />
            Sign Out
          </Button>
        </ScrollReveal>
      </nav>
    </div>
  )
}
