// Currency exchange service using free API
const EXCHANGE_API_BASE = "https://api.exchangerate-api.com/v4/latest";
const FIXER_API_BASE = "https://api.fixer.io/latest";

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

// Free currency API - no key required
export async function getExchangeRate(from: string, to: string, amount: number = 1): Promise<CurrencyRate | null> {
  try {
    const response = await fetch(`${EXCHANGE_API_BASE}/${from.toUpperCase()}`);
    
    if (!response.ok) {
      throw new Error(`Currency API error: ${response.status}`);
    }
    
    const data = await response.json();
    const targetRate = data.rates[to.toUpperCase()];
    
    if (!targetRate) {
      throw new Error(`Currency ${to} not found`);
    }
    
    return {
      base: from.toUpperCase(),
      target: to.toUpperCase(),
      rate: targetRate,
      date: data.date,
      amount,
      converted: amount * targetRate
    };
  } catch (error) {
    console.error('Error fetching exchange rate:', error);
    return null;
  }
}

export async function getCurrencyComparison(baseCurrency: string, targetCurrencies: string[]): Promise<CurrencyComparison | null> {
  try {
    const response = await fetch(`${EXCHANGE_API_BASE}/${baseCurrency.toUpperCase()}`);
    
    if (!response.ok) {
      throw new Error(`Currency API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    const rates = targetCurrencies.map(currency => {
      const rate = data.rates[currency.toUpperCase()];
      return {
        currency: currency.toUpperCase(),
        rate: rate || 0
      };
    }).filter(item => item.rate > 0);
    
    return {
      base: baseCurrency.toUpperCase(),
      rates,
      timestamp: data.date
    };
  } catch (error) {
    console.error('Error fetching currency comparison:', error);
    return null;
  }
}

export async function getPopularCurrencies(): Promise<CurrencyComparison | null> {
  const popularCurrencies = ['EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'CNY', 'RUB'];
  return getCurrencyComparison('USD', popularCurrencies);
}

// Currency name mapping for better UX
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