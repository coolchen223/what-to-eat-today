'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Restaurant } from '@/types/database';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { priceRangeLabel, CUISINE_TYPES, COMMON_TAGS } from '@/lib/utils';
import { MapPin, Phone, Pencil, Trash2, Loader2 } from 'lucide-react';

interface Props {
  restaurant: Restaurant;
  groupId: string;
}

export function RestaurantCard({ restaurant: r, groupId }: Props) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    name: r.name, cuisine_type: r.cuisine_type ?? '', price_range: r.price_range?.toString() ?? '',
    address: r.address ?? '', phone: r.phone ?? '', notes: r.notes ?? '', tags: r.tags,
  });
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleDelete() {
    if (!confirm(`確定要刪除「${r.name}」嗎？`)) return;
    setDeleting(true);
    try {
      const { error } = await supabase.from('restaurants').update({ is_active: false }).eq('id', r.id);
      if (error) throw error;
      toast({ title: '已刪除' });
      router.refresh();
    } catch {
      toast({ title: '刪除失敗', variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('restaurants').update({
        name: form.name,
        cuisine_type: form.cuisine_type || null,
        price_range: form.price_range ? Number(form.price_range) : null,
        address: form.address || null,
        phone: form.phone || null,
        notes: form.notes || null,
        tags: form.tags,
      }).eq('id', r.id);
      if (error) throw error;
      toast({ title: '已更新' });
      setEditOpen(false);
      router.refresh();
    } catch {
      toast({ title: '更新失敗', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  }

  function toggleTag(tag: string) {
    setForm(f => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag],
    }));
  }

  return (
    <>
      <Card>
        <CardContent className="py-4 px-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold">{r.name}</h3>
                {r.cuisine_type && <Badge variant="outline" className="text-xs">{r.cuisine_type}</Badge>}
                {r.price_range && <span className="text-sm text-muted-foreground">{priceRangeLabel(r.price_range)}</span>}
              </div>
              {r.address && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3 flex-shrink-0" />
                  {r.address}
                </p>
              )}
              {r.phone && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Phone className="h-3 w-3 flex-shrink-0" />
                  {r.phone}
                </p>
              )}
              {r.notes && <p className="text-xs text-muted-foreground mt-1 italic line-clamp-2">{r.notes}</p>}
              {r.tags.length > 0 && (
                <div className="flex gap-1 mt-2 flex-wrap">
                  {r.tags.map(t => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
                </div>
              )}
            </div>
            <div className="flex gap-1 flex-shrink-0">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditOpen(true)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>編輯餐廳</DialogTitle></DialogHeader>
          <form onSubmit={handleSave} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label>餐廳名稱 *</Label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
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
                  <SelectTrigger><SelectValue placeholder="選擇價位" /></SelectTrigger>
                  <SelectContent>
                    {[1,2,3,4].map(p => <SelectItem key={p} value={p.toString()}>{priceRangeLabel(p)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>地址</Label>
              <Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>電話</Label>
              <Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label>備註</Label>
              <Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} />
            </div>
            <div className="space-y-2">
              <Label>標籤</Label>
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
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>取消</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}儲存
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
