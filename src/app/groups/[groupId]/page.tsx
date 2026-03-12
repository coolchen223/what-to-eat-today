import { createClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { RestaurantList } from '@/components/restaurants/restaurant-list';
import { CreateRestaurantDialog } from '@/components/restaurants/create-restaurant-dialog';
import { CreateVoteDialog } from '@/components/votes/create-vote-dialog';
import { RandomPickButton } from '@/components/restaurants/random-pick-button';
import { InviteCodeCard } from '@/components/groups/invite-code-card';
import { VotesList } from '@/components/votes/votes-list';
import { ArrowLeft, Users } from 'lucide-react';

interface Props {
  params: Promise<{ groupId: string }>;
}

export default async function GroupDetailPage({ params }: Props) {
  const { groupId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/auth/login');

  // Check membership
  const { data: membership } = await supabase
    .from('group_members')
    .select('role')
    .eq('group_id', groupId)
    .eq('user_id', user.id)
    .single();

  if (!membership) notFound();

  // Get group info
  const { data: group } = await supabase
    .from('groups')
    .select('*')
    .eq('id', groupId)
    .single();

  if (!group) notFound();

  // Get restaurants
  const { data: restaurants } = await supabase
    .from('restaurants')
    .select('*')
    .eq('group_id', groupId)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  // Get active votes
  const { data: votes } = await supabase
    .from('votes')
    .select('*')
    .eq('group_id', groupId)
    .order('created_at', { ascending: false })
    .limit(5);

  const activeRestaurants = restaurants ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link href="/groups" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-3">
          <ArrowLeft className="h-4 w-4 mr-1" />
          所有群組
        </Link>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold">{group.name}</h1>
            {group.description && <p className="text-muted-foreground text-sm mt-1">{group.description}</p>}
          </div>
          {membership.role === 'owner' && <Badge variant="secondary">管理員</Badge>}
        </div>
      </div>

      {/* Invite Code */}
      <InviteCodeCard inviteCode={group.invite_code} />

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <CreateRestaurantDialog groupId={groupId} />
        <RandomPickButton restaurants={activeRestaurants} />
        <CreateVoteDialog groupId={groupId} restaurants={activeRestaurants} />
      </div>

      {/* Votes Section */}
      {votes && votes.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-3">投票活動</h2>
          <VotesList votes={votes} groupId={groupId} />
        </div>
      )}

      {/* Restaurants */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">
            餐廳清單
            <span className="text-sm font-normal text-muted-foreground ml-2">({activeRestaurants.length})</span>
          </h2>
        </div>
        <RestaurantList restaurants={activeRestaurants} groupId={groupId} />
      </div>
    </div>
  );
}
