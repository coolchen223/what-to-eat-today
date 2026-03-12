'use client';

import { useState, useEffect } from 'react';
import type { Vote } from '@/types/database';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { getVoterToken, priceRangeLabel } from '@/lib/utils';
import { Loader2, Check } from 'lucide-react';

interface TallyOption {
  id: string;
  vote_id: string;
  restaurant_id: string | null;
  custom_name: string | null;
  restaurants: { name: string; cuisine_type: string | null; price_range: number | null } | null;
  count: number;
  voters: string[];
}

interface Props {
  vote: Vote;
  options: TallyOption[];
  totalVotes: number;
}

export function VoteForm({ vote, options, totalVotes }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [voterName, setVoterName] = useState('');
  const [loading, setLoading] = useState(false);
  const [voted, setVoted] = useState(false);
  const [voterToken, setVoterToken] = useState('');

  useEffect(() => {
    const token = getVoterToken();
    setVoterToken(token);
    // Check if already voted
    const key = `voted_${vote.id}`;
    if (localStorage.getItem(key)) setVoted(true);
  }, [vote.id]);

  async function handleVote(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !voterName.trim()) return;
    setLoading(true);
    const supabase = createClient();
    try {
      const { error } = await supabase.from('vote_responses').insert({
        vote_id: vote.id,
        option_id: selectedId,
        voter_name: voterName.trim(),
        voter_token: voterToken,
      });
      if (error) {
        if (error.code === '23505') {
          toast({ title: '你已經投過票了', variant: 'destructive' });
          setVoted(true);
          return;
        }
        throw error;
      }
      localStorage.setItem(`voted_${vote.id}`, '1');
      setVoted(true);
      toast({ title: '投票成功！🎉' });
    } catch (err: unknown) {
      toast({ title: '投票失敗', description: err instanceof Error ? err.message : '請稍後再試', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  if (voted) {
    return (
      <Card className="text-center">
        <CardContent className="py-10">
          <div className="text-4xl mb-3">✅</div>
          <h2 className="text-xl font-bold">感謝你的投票！</h2>
          <p className="text-muted-foreground text-sm mt-1">目前共 {totalVotes} 票，投票截止後將公布結果</p>
          <div className="mt-4 space-y-2">
            {options.sort((a,b) => b.count - a.count).map(opt => (
              <div key={opt.id} className="flex items-center gap-2">
                <span className="text-sm flex-1 text-left">{opt.restaurants?.name || opt.custom_name}</span>
                <span className="text-sm font-medium">{opt.count} 票</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleVote} className="space-y-4">
      <div className="space-y-2">
        <Label>你的名字</Label>
        <Input
          placeholder="輸入你的暱稱"
          value={voterName}
          onChange={e => setVoterName(e.target.value)}
          required
          maxLength={30}
        />
      </div>

      <div className="space-y-2">
        <Label>選擇餐廳</Label>
        <div className="space-y-2">
          {options.map(opt => {
            const r = opt.restaurants;
            const name = r?.name || opt.custom_name || '未知餐廳';
            const selected = selectedId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedId(opt.id)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  selected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 bg-card'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selected ? 'border-primary bg-primary' : 'border-muted-foreground'}`}>
                    {selected && <Check className="h-3 w-3 text-white" />}
                  </div>
                  <div>
                    <p className="font-medium">{name}</p>
                    <div className="flex gap-2 text-xs text-muted-foreground">
                      {r?.cuisine_type && <span>{r.cuisine_type}</span>}
                      {r?.price_range && <span>{priceRangeLabel(r.price_range)}</span>}
                    </div>
                  </div>
                  <div className="ml-auto text-sm text-muted-foreground">{opt.count} 票</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={!selectedId || !voterName || loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        投票
      </Button>
    </form>
  );
}
