'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Vote } from '@/types/database';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate, isVoteExpired } from '@/lib/utils';
import { ExternalLink, Copy, Check, Clock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Props {
  votes: Vote[];
  groupId: string;
}

export function VotesList({ votes, groupId }: Props) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function copyVoteLink(token: string, id: string) {
    const url = `${window.location.origin}/vote/${token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast({ title: '投票連結已複製！' });
  }

  return (
    <div className="space-y-2">
      {votes.map(vote => {
        const expired = isVoteExpired(vote.closes_at);
        return (
          <Card key={vote.id} className={expired ? 'opacity-75' : ''}>
            <CardContent className="py-3 px-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-sm">{vote.title}</h3>
                    <Badge variant={expired ? 'secondary' : 'default'} className="text-xs">
                      {expired ? '已結束' : '進行中'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{expired ? '已於' : '截止於'} {formatDate(vote.closes_at)}</span>
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => copyVoteLink(vote.public_token, vote.id)}
                    title="複製投票連結"
                  >
                    {copiedId === vote.id ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7" asChild>
                    <Link href={`/vote/${vote.public_token}`} target="_blank">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
