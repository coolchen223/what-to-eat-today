import { z } from 'zod';

export const createGroupSchema = z.object({
  name: z.string().min(1, '群組名稱必填').max(50, '名稱最多50字'),
  description: z.string().max(200, '描述最多200字').optional(),
});

export const joinGroupSchema = z.object({
  invite_code: z.string().min(1, '請輸入邀請碼').max(20),
});

export const createRestaurantSchema = z.object({
  name: z.string().min(1, '餐廳名稱必填').max(100),
  cuisine_type: z.string().max(30).optional(),
  price_range: z.coerce.number().int().min(1).max(4).optional(),
  address: z.string().max(200).optional(),
  phone: z.string().max(20).optional(),
  notes: z.string().max(500).optional(),
  tags: z.array(z.string()).max(10).optional(),
});

export const createVoteSchema = z.object({
  title: z.string().min(1, '投票標題必填').max(100),
  description: z.string().max(300).optional(),
  closes_at: z.string().min(1, '請設定截止時間'),
  restaurant_ids: z.array(z.string().uuid()).min(2, '至少選2家餐廳').max(10, '最多選10家'),
});

export const castVoteSchema = z.object({
  option_id: z.string().uuid('請選擇一個選項'),
  voter_name: z.string().min(1, '請輸入你的名字').max(30),
  voter_token: z.string().optional(),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type JoinGroupInput = z.infer<typeof joinGroupSchema>;
export type CreateRestaurantInput = z.infer<typeof createRestaurantSchema>;
export type CreateVoteInput = z.infer<typeof createVoteSchema>;
export type CastVoteInput = z.infer<typeof castVoteSchema>;
