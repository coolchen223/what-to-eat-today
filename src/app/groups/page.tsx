import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CreateGroupDialog } from '@/components/groups/create-group-dialog';
import { JoinGroupDialog } from '@/components/groups/join-group-dialog';
import { Users, ChevronRight, Plus } from 'lucide-react';

export default async function GroupsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: memberships } = await supabase
    .from('group_members')
    .select('role, groups(*)')
    .eq('user_id', user!.id)
    .order('joined_at', { ascending: false });

  const groups = memberships?.map(m => ({ ...m.groups!, role: m.role })) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">我的群組</h1>
          <p className="text-muted-foreground text-sm mt-1">和朋友一起決定今天吃什麼</p>
        </div>
      </div>

      <div className="flex gap-2">
        <CreateGroupDialog />
        <JoinGroupDialog />
      </div>

      {groups.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <div className="text-4xl mb-3">🍽️</div>
            <p className="text-muted-foreground">還沒有群組</p>
            <p className="text-sm text-muted-foreground mt-1">建立一個群組，邀請朋友一起來！</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {groups.map(group => (
            <Link key={group.id} href={`/groups/${group.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg flex items-center gap-2">
                        {group.name}
                        {group.role === 'owner' && (
                          <Badge variant="secondary" className="text-xs">管理員</Badge>
                        )}
                      </CardTitle>
                      {group.description && (
                        <CardDescription className="mt-1 line-clamp-1">{group.description}</CardDescription>
                      )}
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" />
                    <span>邀請碼：{group.invite_code}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
