import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { isVoteExpired, formatDate } from '@/lib/utils';
import { VoteForm } from '@/components/votes/vote-form';
import { VoteResults } from '@/components/votes/vote-results';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';

interface Props {
  params: Promise<{ token: string }>;
}

export default async function VotePage({ params }: Props) {
  const { token } = await params;
  const supabase = await createClient();

  // Get vote by public token
  const { data: vote } = await supabase
    .from('votes')
    .select('*')
    .eq('public_token', token)
    .single();

  if (!vote) notFound();

  // Get vote options with restaurant info
  const { data: options } = await supabase
    .from('vote_options')
    .select('*, restaurants(name, cuisine_type, price_range)')
    .eq('vote_id', vote.id);

  // Get all responses
  const { data: responses } = await supabase
    .from('vote_responses')
    .select('option_id, voter_name')
    .eq('vote_id', vote.id);

  const expired = isVoteExpired(vote.closes_at);

  // Tally votes
  const tally = (options ?? []).map(opt => ({
    ...opt,
    count: (responses ?? []).filter(r => r.option_id === opt.id).length,
    voters: (responses ?? []).filter(r => r.option_id === opt.id).map(r => r.voter_name),
  }));
  const totalVotes = responses?.length ?? 0;
  const winner = expired ? tally.sort((a, b) => b.count - a.count)[0] : null;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant={expired ? 'secondary' : 'default'}>
            {expired ? '投票已結束' : '投票進行中'}
          </Badge>
        </div>
        <h1 className="text-2xl font-bold">{vote.title}</h1>
        {vote.description && <p className="text-muted-foreground mt-1">{vote.description}</p>}
        <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
          <Clock className="h-4 w-4" />
          <span>{expired ? '截止於' : '截止時間：'} {formatDate(vote.closes_at)}</span>
        </div>
      </div>

      {expired ? (
        <VoteResults tally={tally} totalVotes={totalVotes} winner={winner} />
      ) : (
        <VoteForm vote={vote} options={tally} totalVotes={totalVotes} />
      )}
    </div>
  );
}
