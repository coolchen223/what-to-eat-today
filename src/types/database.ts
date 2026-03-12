export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      groups: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          invite_code: string;
          owner_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['groups']['Row'], 'id' | 'invite_code' | 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['groups']['Insert']>;
      };
      group_members: {
        Row: {
          id: string;
          group_id: string;
          user_id: string;
          role: 'owner' | 'member';
          joined_at: string;
        };
        Insert: Omit<Database['public']['Tables']['group_members']['Row'], 'id' | 'joined_at'>;
        Update: Partial<Database['public']['Tables']['group_members']['Insert']>;
      };
      restaurants: {
        Row: {
          id: string;
          group_id: string;
          name: string;
          cuisine_type: string | null;
          price_range: number | null;
          address: string | null;
          phone: string | null;
          notes: string | null;
          tags: string[];
          is_active: boolean;
          added_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['restaurants']['Row'], 'id' | 'tags' | 'is_active' | 'created_at' | 'updated_at'> & { tags?: string[]; is_active?: boolean };
        Update: Partial<Database['public']['Tables']['restaurants']['Insert']>;
      };
      votes: {
        Row: {
          id: string;
          group_id: string;
          title: string;
          description: string | null;
          public_token: string;
          created_by: string;
          closes_at: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['votes']['Row'], 'id' | 'public_token' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['votes']['Insert']>;
      };
      vote_options: {
        Row: {
          id: string;
          vote_id: string;
          restaurant_id: string | null;
          custom_name: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['vote_options']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['vote_options']['Insert']>;
      };
      vote_responses: {
        Row: {
          id: string;
          vote_id: string;
          option_id: string;
          voter_name: string;
          voter_token: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['vote_responses']['Row'], 'id' | 'voter_token' | 'created_at'> & { voter_token?: string };
        Update: Partial<Database['public']['Tables']['vote_responses']['Insert']>;
      };
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
    };
  };
}

// Convenience types
export type Group = Database['public']['Tables']['groups']['Row'];
export type GroupMember = Database['public']['Tables']['group_members']['Row'];
export type Restaurant = Database['public']['Tables']['restaurants']['Row'];
export type Vote = Database['public']['Tables']['votes']['Row'];
export type VoteOption = Database['public']['Tables']['vote_options']['Row'];
export type VoteResponse = Database['public']['Tables']['vote_responses']['Row'];
export type Profile = Database['public']['Tables']['profiles']['Row'];

export type PriceRange = 1 | 2 | 3 | 4;

export interface RestaurantFilters {
  cuisine_type?: string;
  price_range?: PriceRange;
  tags?: string[];
  search?: string;
}

export interface VoteWithOptions extends Vote {
  vote_options: (VoteOption & {
    restaurants: Pick<Restaurant, 'name' | 'cuisine_type'> | null;
    _count: number;
  })[];
  total_votes: number;
}
