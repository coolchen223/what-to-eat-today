import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function priceRangeLabel(range: number): string {
  return '$'.repeat(range);
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('zh-TW', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function isVoteExpired(closesAt: string): boolean {
  return new Date(closesAt) < new Date();
}

export function getVoterToken(): string {
  if (typeof window === 'undefined') return '';
  const key = 'voter_token';
  let token = localStorage.getItem(key);
  if (!token) {
    token = Math.random().toString(36).slice(2, 14);
    localStorage.setItem(key, token);
  }
  return token;
}

export function pickRandom<T>(arr: T[]): T | null {
  if (!arr.length) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

export const CUISINE_TYPES = [
  '台灣料理', '日式料理', '韓式料理', '中式料理', '義式料理',
  '美式料理', '泰式料理', '越南料理', '印度料理', '墨西哥料理',
  '早午餐', '小吃', '燒烤', '火鍋', '拉麵', '壽司', '素食', '其他',
];

export const COMMON_TAGS = [
  '外送', '內用', '停車場', '不辣', '辣', '素食友善',
  '寵物友善', '聚餐', '商業午餐', '宵夜', '甜點',
];
