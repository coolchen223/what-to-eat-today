'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { createGroupSchema } from '@/lib/validations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { Plus, Loader2 } from 'lucide-react';

export function CreateGroupDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = createGroupSchema.safeParse({ name, description });
    if (!parsed.success) {
      toast({ title: '請檢查輸入', description: parsed.error.errors[0].message, variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('請先登入');

      const { error } = await supabase.from('groups').insert({
        name: parsed.data.name,
        description: parsed.data.description || null,
        owner_id: user.id,
      });
      if (error) throw error;

      toast({ title: '群組建立成功！' });
      setOpen(false);
      setName('');
      setDescription('');
      router.refresh();
    } catch (err: unknown) {
      toast({ title: '建立失敗', description: err instanceof Error ? err.message : '請稍後再試', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          建立群組
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>建立新群組</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="group-name">群組名稱 *</Label>
            <Input
              id="group-name"
              placeholder="例如：公司午餐團"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="group-desc">描述（選填）</Label>
            <Textarea
              id="group-desc"
              placeholder="這個群組的用途..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              建立
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
