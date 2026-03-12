'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { LogOut, UtensilsCrossed } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export function NavBar({ user }: { user: User }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/auth/login');
    router.refresh();
    toast({ title: '已登出' });
  }

  const displayName = user.user_metadata?.display_name || user.email?.split('@')[0] || '用戶';

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="flex items-center justify-between h-14">
          <Link href="/groups" className="flex items-center gap-2 font-bold text-orange-600">
            <UtensilsCrossed className="h-5 w-5" />
            <span className="hidden sm:inline">今天吃什麼</span>
            <span className="sm:hidden">🍜</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden sm:block">{displayName}</span>
            <Button variant="ghost" size="icon" onClick={handleLogout} title="登出">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
