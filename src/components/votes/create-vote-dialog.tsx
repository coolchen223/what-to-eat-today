'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { Restaurant } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Vote, Loader2 } from 'lucide-react';

interface Props {
  groupId: string;
  restaurants: Restaurant[];
}

export function CreateVoteDialog({ groupId, restaurants }: Props) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [closesAt, setClosesAt] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  function toggleRestaurant(id: string) {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  // Default closes_at to tomorrow
  function getDefaultClosesAt() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setMinutes(0, 0, 0);
    return d.toISOString().slice(0, 16);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (selectedIds.length < 2) {
      toast({ title: '請至少選擇2家餐廳', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('請先登入');

      // Create vote
      const { data: vote, error: voteError } = await supabase.from('votes').insert({
        group_id: groupId,
        title,
        description: description || null,
        closes_at: new Date(closesAt).toISOString(),
        created_by: user.id,
        is_active: true,
      }).select().single();
      if (voteError || !vote) throw voteError ?? new Error('建立失敗');

      // Create vote options
      const options = selectedIds.map(rid => ({
        vote_id: vote.id,
        restaurant_id: rid,
      }));
      const { error: optionsError } = await supabase.from('vote_options').insert(options);
      if (optionsError) throw optionsError;

      toast({ title: '投票建立成功！' });
      setOpen(false);
      setTitle(''); setDescription(''); setClosesAt(''); setSelectedIds([]);
      router.refresh();
    } catch (err: unknown) {
      toast({ title: '建立失敗', description: err instanceof Error ? err.message : '請稍後再試', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={o => { setOpen(o); if (o && !closesAt) setClosesAt(getDefaultClosesAt()); }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={restaurants.length < 2}>
          <Vote className="mr-1.5 h-4 w-4" />
          建立投票
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>建立投票</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>投票標題 *</Label>
            <Input placeholder="今天午餐吃哪家？" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>描述（選填）</Label>
            <Textarea placeholder="補充說明..." value={description} onChange={e => setDescription(e.target.value)} rows={2} />
          </div>
          <div className="space-y-2">
            <Label>投票截止時間 *</Label>
            <Input type="datetime-local" value={closesAt} onChange={e => setClosesAt(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label>選擇餐廳（至少2家）*</Label>
            <div className="space-y-2 max-h-48 overflow-y-auto rounded-md border p-2">
              {restaurants.map(r => (
                <label key={r.id} className="flex items-center gap-2 p-2 rounded hover:bg-accent cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(r.id)}
                    onChange={() => toggleRestaurant(r.id)}
                    className="rounded"
                  />
                  <span className="text-sm">{r.name}</span>
                  {r.cuisine_type && <span className="text-xs text-muted-foreground">({r.cuisine_type})</span>}
                </label>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">已選 {selectedIds.length} 家</p>
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}建立
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
