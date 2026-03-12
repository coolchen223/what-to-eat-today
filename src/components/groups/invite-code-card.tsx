'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';

export function InviteCodeCard({ inviteCode }: { inviteCode: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card className="bg-orange-50 border-orange-200">
      <CardContent className="py-3 px-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-orange-700 font-medium">群組邀請碼</p>
            <p className="font-mono text-xl font-bold text-orange-800 tracking-widest">{inviteCode}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="border-orange-300 hover:bg-orange-100"
          >
            {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
            <span className="ml-1">{copied ? '已複製' : '複製'}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
