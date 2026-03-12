'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { priceRangeLabel } from '@/lib/utils';
import { Trophy } from 'lucide-react';

interface TallyOption {
  id: string;
  restaurants: { name: string; cuisine_type: string | null; price_range: number | null } | null;
  custom_name: string | null;
  count: number;
  voters: string[];
}

interface Props {
  tally: TallyOption[];
  totalVotes: number;
  winner: TallyOption | null;
}

export function VoteResults({ tally, totalVotes, winner }: Props) {
  const sorted = [...tally].sort((a, b) => b.count - a.count);
  const maxVotes = sorted[0]?.count ?? 0;

  return (
    <div className="space-y-4">
      {winner && (
        <Card className="border-yellow-300 bg-yellow-50">
          <CardContent className="py-6 text-center">
            <Trophy className="h-10 w-10 text-yellow-500 mx-auto mb-2" />
            <p className="text-sm text-yellow-700 font-medium mb-1">🎉 獲勝餐廳</p>
            <h2 className="text-2xl font-bold">{winner.restaurants?.name || winner.custom_name}</h2>
            {winner.restaurants?.cuisine_type && (
              <p className="text-muted-foreground text-sm mt-1">{winner.restaurants.cuisine_type}</p>
            )}
            <p className="font-semibold mt-2">{winner.count} 票 / {totalVotes} 票</p>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="font-semibold mb-3 flex items-center gap-2">
          投票結果
          <span className="text-sm font-normal text-muted-foreground">共 {totalVotes} 票</span>
        </h2>

        {totalVotes === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">本次投票沒有人參與</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {sorted.map((opt, idx) => {
              const name = opt.restaurants?.name || opt.custom_name || '未知';
              const pct = totalVotes > 0 ? Math.round((opt.count / totalVotes) * 100) : 0;
              const isWinner = opt.count === maxVotes && maxVotes > 0;

              return (
                <div key={opt.id} className="space-y-1">
                  <div className="flex items-center gap-2">
                    {isWinner && <Trophy className="h-4 w-4 text-yellow-500 flex-shrink-0" />}
                    <span className={`font-medium text-sm flex-1 ${!isWinner && 'ml-6'}`}>{name}</span>
                    <span className="text-sm font-bold">{opt.count} 票 ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${isWinner ? 'bg-primary' : 'bg-muted-foreground/40'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  {opt.voters.length > 0 && (
                    <p className="text-xs text-muted-foreground ml-6">
                      {opt.voters.join('、')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
