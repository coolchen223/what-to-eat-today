import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
      <div className="text-6xl mb-4">🍽️</div>
      <h1 className="text-2xl font-bold mb-2">找不到這個頁面</h1>
      <p className="text-muted-foreground mb-6">可能是連結失效或頁面已移除</p>
      <Button asChild>
        <Link href="/groups">回到首頁</Link>
      </Button>
    </div>
  );
}
