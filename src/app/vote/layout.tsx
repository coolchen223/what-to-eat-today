import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '投票 | 今天吃什麼',
};

export default function VoteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <header className="border-b bg-white/80 backdrop-blur">
        <div className="container mx-auto px-4 max-w-lg h-14 flex items-center">
          <span className="font-bold text-orange-600 flex items-center gap-2">
            <span>🍜</span>
            今天吃什麼
          </span>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8 max-w-lg">
        {children}
      </main>
    </div>
  );
}
