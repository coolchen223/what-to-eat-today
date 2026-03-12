'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/hooks/use-toast';
import { UserPlus, Loader2 } from 'lucide-react';

export function JoinGroupDialog() {
  const [open, setOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteCode.trim()) return;

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('請先登入');

      // Find group by invite code
      const { data: group, error: groupError } = await supabase
        .from('groups')
        .select('id, name')
        .eq('invite_code', inviteCode.trim())
        .single();

      if (groupError || !group) throw new Error('找不到此邀請碼對應的群組');

      // Check if already a member
      const { data: existing } = await supabase
        .from('group_members')
        .select('id')
        .eq('group_id', group.id)
        .eq('user_id', user.id)
        .single();

      if (existing) {
        toast({ title: '你已經是這個群組的成員了' });
        setOpen(false);
        router.push(`/groups/${group.id}`);
        return;
      }

      // Join group
      const { error: joinError } = await supabase
        .from('group_members')
        .insert({ group_id: group.id, user_id: user.id, role: 'member' });

      if (joinError) throw joinError;

      toast({ title: `成功加入「${group.name}」！` });
      setOpen(false);
      setInviteCode('');
      router.push(`/groups/${group.id}`);
      router.refresh();
    } catch (err: unknown) {
      toast({ title: '加入失敗', description: err instanceof Error ? err.message : '請稍後再試', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <UserPlus className="mr-2 h-4 w-4" />
          加入群組
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>加入群組</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleJoin} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="invite-code">邀請碼</Label>
            <Input
              id="invite-code"
              placeholder="輸入8位邀請碼"
              value={inviteCode}
              onChange={e => setInviteCode(e.target.value)}
              required
              className="font-mono text-lg tracking-wider text-center"
              maxLength={8}
            />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>取消</Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              加入
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
