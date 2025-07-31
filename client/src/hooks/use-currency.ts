import { useQuery } from '@tanstack/react-query';

export interface CurrencyRate {
  base: string;
  target: string;
  rate: number;
  date: string;
  amount?: number;
  converted?: number;
}

export interface CurrencyComparison {
  base: string;
  rates: Array<{
    currency: string;
    rate: number;
    change24h?: number;
  }>;
  timestamp: string;
}

export function useExchangeRate(from: string, to: string, amount: number = 1) {
  return useQuery<CurrencyRate>({
    queryKey: ['currency', 'rate', from, to, amount],
    queryFn: async () => {
      const response = await fetch(`/api/currency/rate/${from}/${to}?amount=${amount}`);
      if (!response.ok) {
        throw new Error('Failed to fetch exchange rate');
      }
      return response.json();
    },
    enabled: Boolean(from && to),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });
}

export function useCurrencyComparison(base: string, targets?: string[]) {
  return useQuery<CurrencyComparison>({
    queryKey: ['currency', 'compare', base, targets],
    queryFn: async () => {
      const url = targets 
        ? `/api/currency/compare/${base}?targets=${targets.join(',')}`
        : `/api/currency/compare/${base}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch currency comparison');
      }
      return response.json();
    },
    enabled: Boolean(base),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });
}

export function usePopularCurrencies() {
  return useQuery<CurrencyComparison>({
    queryKey: ['currency', 'popular'],
    queryFn: async () => {
      const response = await fetch('/api/currency/popular');
      if (!response.ok) {
        throw new Error('Failed to fetch popular currencies');
      }
      return response.json();
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes
  });
}

export function useAllWorldCurrencies(base: string = 'USD') {
  return useQuery<CurrencyComparison>({
    queryKey: ['currency', 'all', base],
    queryFn: async () => {
      const response = await fetch(`/api/currency/all/${base}`);
      if (!response.ok) {
        throw new Error('Failed to fetch all world currencies');
      }
      return response.json();
    },
    enabled: Boolean(base),
    staleTime: 15 * 60 * 1000, // 15 minutes
    refetchInterval: 15 * 60 * 1000, // Refresh every 15 minutes
  });
}

export function useMajorCurrencies(base: string = 'USD') {
  return useQuery<CurrencyComparison>({
    queryKey: ['currency', 'major', base],
    queryFn: async () => {
      const response = await fetch(`/api/currency/major/${base}`);
      if (!response.ok) {
        throw new Error('Failed to fetch major currencies');
      }
      return response.json();
    },
    enabled: Boolean(base),
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes
  });
}

export function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 4
    }).format(amount);
  } catch {
    return `${amount.toFixed(4)} ${currency.toUpperCase()}`;
  }
}

export const CURRENCY_NAMES: Record<string, string> = {
  'USD': 'US Dollar',
  'EUR': 'Euro',
  'GBP': 'British Pound',
  'JPY': 'Japanese Yen',
  'CHF': 'Swiss Franc',
  'CAD': 'Canadian Dollar',
  'AUD': 'Australian Dollar',
  'CNY': 'Chinese Yuan',
  'RUB': 'Russian Ruble',
  'KRW': 'South Korean Won',
  'INR': 'Indian Rupee',
  'BRL': 'Brazilian Real',
  'MXN': 'Mexican Peso',
  'NOK': 'Norwegian Krone',
  'SEK': 'Swedish Krona',
  'DKK': 'Danish Krone',
  'PLN': 'Polish Zloty',
  'TRY': 'Turkish Lira',
  'ZAR': 'South African Rand',
  'SGD': 'Singapore Dollar',
  'HKD': 'Hong Kong Dollar',
  'NZD': 'New Zealand Dollar'
};

export function getCurrencyName(code: string): string {
  return CURRENCY_NAMES[code.toUpperCase()] || code.toUpperCase();
}