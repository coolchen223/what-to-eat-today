export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4">
      <div className="mb-8 text-center">
        <div className="text-5xl mb-3">🍜</div>
        <h1 className="text-2xl font-bold text-orange-700">今天吃什麼</h1>
        <p className="text-sm text-muted-foreground mt-1">讓選餐變得簡單有趣</p>
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
