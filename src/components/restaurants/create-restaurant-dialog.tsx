'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { CUISINE_TYPES, COMMON_TAGS, priceRangeLabel } from '@/lib/utils';
import { Plus, Loader2 } from 'lucide-react';

export function CreateRestaurantDialog({ groupId }: { groupId: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', cuisine_type: '', price_range: '', address: '', phone: '', notes: '', tags: [] as string[] });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  function toggleTag(tag: string) {
    setForm(f => ({ ...f, tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag] }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('請先登入');
      const { error } = await supabase.from('restaurants').insert({
        group_id: groupId,
        name: form.name,
        cuisine_type: form.cuisine_type || null,
        price_range: form.price_range ? Number(form.price_range) : null,
        address: form.address || null,
        phone: form.phone || null,
        notes: form.notes || null,
        tags: form.tags,
        added_by: user.id,
      });
      if (error) throw error;
      toast({ title: '餐廳新增成功！' });
      setOpen(false);
      setForm({ name: '', cuisine_type: '', price_range: '', address: '', phone: '', notes: '', tags: [] });
      router.refresh();
    } catch (err: unknown) {
      toast({ title: '新增失敗', description: err instanceof Error ? err.message : '請稍後再試', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="mr-1.5 h-4 w-4" />
          新增餐廳
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>新增餐廳</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>餐廳名稱 *</Label>
            <Input placeholder="例如：鬍鬚張魯肉飯" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>料理類型</Label>
              <Select value={form.cuisine_type} onValueChange={v => setForm(f => ({ ...f, cuisine_type: v }))}>
                <SelectTrigger><SelectValue placeholder="選擇類型" /></SelectTrigger>
                <SelectContent>
                  {CUISINE_TYPES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>價位</Label>
              <Select value={form.price_range} onValueChange={v => setForm(f => ({ ...f, price_range: v }))}>
                <SelectTrigger><SelectValue placeholder="價位" /></SelectTrigger>
                <SelectContent>
                  {[1,2,3,4].map(p => <SelectItem key={p} value={p.toString()}>{priceRangeLabel(p)}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>地址（選填）</Label>
            <Input placeholder="台北市大安區..." value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label>電話（選填）</Label>
            <Input placeholder="02-xxxx-xxxx" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
          </div>
          <div className="space-y-2">
            <Label>備註（選填）</Label>
            <Textarea placeholder="特色、推薦菜..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} />
          </div>
          <div className="space-y-2">
            <Label>標籤（選填）</Label>
            <div className="flex gap-1.5 flex-wrap">
              {COMMON_TAGS.map(tag => (
                <button key={tag} type="button" onClick={() => toggleTag(tag)}
                  className={`px-2 py-0.5 text-xs rounded-full border transition-colors ${form.tags.includes(tag) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border hover:bg-accent'}`}>
                  {tag}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}新增
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
