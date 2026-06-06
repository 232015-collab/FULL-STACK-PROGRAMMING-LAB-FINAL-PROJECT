'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import { ThemeToggle } from './ThemeToggle';
import { GlobalSearch } from './GlobalSearch';
import { Button } from '@/components/ui/button';
import { Shield, LayoutDashboard, LogOut, User, Info, Briefcase, Mail } from 'lucide-react';
import NotificationBell from './NotificationBell';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    return `/dashboard/${user.role}`;
  };

  const publicNavLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About', icon: Info },
    { href: '/services', label: 'Services', icon: Briefcase },
    { href: '/contact', label: 'Contact', icon: Mail },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60 shadow-sm">
      <div className="container flex h-16 items-center justify-between px-4 sm:px-8 mx-auto max-w-7xl">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="p-2 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              SecureCare
            </span>
          </Link>

          {!loading && (
            <nav className="hidden md:flex items-center gap-5 text-sm font-medium ml-4">
              {/* Always show public links */}
              {publicNavLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={`transition-colors hover:text-foreground/80 ${
                    (href === '/' ? pathname === '/' : pathname.startsWith(href))
                      ? 'text-foreground'
                      : 'text-foreground/60'
                  }`}
                >
                  {label}
                </Link>
              ))}

              {/* Dashboard link for logged-in users */}
              {user && (
                <Link
                  href={getDashboardLink()}
                  className={`transition-colors hover:text-foreground/80 ${
                    pathname.startsWith('/dashboard') ? 'text-foreground' : 'text-foreground/60'
                  }`}
                >
                  Dashboard
                </Link>
              )}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Global Search — Ctrl+K command palette */}
          <GlobalSearch />

          {/* Notification Bell — only for logged-in users */}
          {user && <NotificationBell />}

          <ThemeToggle />

          {!loading && (
            <>
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="gap-2 rounded-full px-4 border-primary/20 hover:bg-primary/10 transition-colors bg-background/50"
                    >
                      <User className="h-4 w-4 text-primary" />
                      <span className="hidden sm:inline font-semibold">{user.name}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 mt-2 rounded-xl shadow-lg border-border/50">
                    <DropdownMenuLabel className="font-normal p-3">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-semibold leading-none">{user.name}</p>
                        <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      asChild
                      className="cursor-pointer p-3 rounded-lg focus:bg-primary/5 focus:text-primary transition-colors"
                    >
                      <Link href={getDashboardLink()} className="flex items-center">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>My Dashboard</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer p-3 rounded-lg transition-colors"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-3">
                  <Link href="/login">
                    <Button
                      variant="ghost"
                      className="rounded-full font-semibold hover:bg-primary/5 hover:text-primary transition-colors"
                    >
                      Log in
                    </Button>
                  </Link>
                  <Link href="/register">
                    <Button className="rounded-full shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5">
                      Get Started
                    </Button>
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
