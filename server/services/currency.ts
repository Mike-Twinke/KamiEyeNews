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
  const popularCurrencies = ['EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'CNY', 'RUB', 'UAH'];
  return getCurrencyComparison('USD', popularCurrencies);
}

export async function getAllWorldCurrencies(baseCurrency: string = 'USD'): Promise<CurrencyComparison | null> {
  try {
    const response = await fetch(`${EXCHANGE_API_BASE}/${baseCurrency.toUpperCase()}`);
    
    if (!response.ok) {
      throw new Error(`Currency API error: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Convert all rates to our format
    const rates = Object.entries(data.rates).map(([currency, rate]) => ({
      currency: currency.toUpperCase(),
      rate: rate as number
    })).sort((a, b) => a.currency.localeCompare(b.currency));
    
    return {
      base: baseCurrency.toUpperCase(),
      rates,
      timestamp: data.date
    };
  } catch (error) {
    console.error('Error fetching all world currencies:', error);
    return null;
  }
}

export async function getMajorCurrencies(baseCurrency: string = 'USD'): Promise<CurrencyComparison | null> {
  const majorCurrencies = [
    'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'CNY', 'RUB', 
    'KRW', 'INR', 'BRL', 'MXN', 'NOK', 'SEK', 'DKK', 'PLN', 
    'TRY', 'ZAR', 'SGD', 'HKD', 'NZD', 'ILS', 'AED', 'SAR', 'UAH'
  ];
  return getCurrencyComparison(baseCurrency, majorCurrencies);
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
  'NZD': 'New Zealand Dollar',
  'ILS': 'Israeli Shekel',
  'AED': 'UAE Dirham',
  'SAR': 'Saudi Riyal',
  'UAH': 'Ukrainian Hryvnia',
  'THB': 'Thai Baht',
  'MYR': 'Malaysian Ringgit',
  'PHP': 'Philippine Peso',
  'IDR': 'Indonesian Rupiah',
  'VND': 'Vietnamese Dong',
  'CZK': 'Czech Koruna',
  'HUF': 'Hungarian Forint',
  'RON': 'Romanian Leu',
  'BGN': 'Bulgarian Lev',
  'HRK': 'Croatian Kuna',
  'ISK': 'Icelandic Krona',
  'EGP': 'Egyptian Pound',
  'MAD': 'Moroccan Dirham',
  'NGN': 'Nigerian Naira',
  'KES': 'Kenyan Shilling',
  'GHS': 'Ghanaian Cedi',
  'UGX': 'Ugandan Shilling',
  'TZS': 'Tanzanian Shilling',
  'ETB': 'Ethiopian Birr',
  'BWP': 'Botswana Pula',
  'ZMW': 'Zambian Kwacha',
  'MWK': 'Malawian Kwacha',
  'AOA': 'Angolan Kwanza',
  'DZD': 'Algerian Dinar',
  'TND': 'Tunisian Dinar',
  'LYD': 'Libyan Dinar',
  'SLL': 'Sierra Leonean Leone',
  'LRD': 'Liberian Dollar',
  'CLP': 'Chilean Peso',
  'COP': 'Colombian Peso',
  'PEN': 'Peruvian Sol',
  'UYU': 'Uruguayan Peso',
  'PYG': 'Paraguayan Guarani',
  'BOB': 'Bolivian Boliviano',
  'VES': 'Venezuelan Bolívar',
  'GYD': 'Guyanese Dollar',
  'SRD': 'Surinamese Dollar',
  'TTD': 'Trinidad & Tobago Dollar',
  'JMD': 'Jamaican Dollar',
  'BBD': 'Barbadian Dollar',
  'BSD': 'Bahamian Dollar',
  'BZD': 'Belize Dollar',
  'GTQ': 'Guatemalan Quetzal',
  'HNL': 'Honduran Lempira',
  'NIO': 'Nicaraguan Córdoba',
  'CRC': 'Costa Rican Colón',
  'PAB': 'Panamanian Balboa',
  'DOP': 'Dominican Peso',
  'HTG': 'Haitian Gourde',
  'CUP': 'Cuban Peso',
  'XCD': 'East Caribbean Dollar',
  'AWG': 'Aruban Florin',
  'ANG': 'Netherlands Antillean Guilder',
  'FJD': 'Fijian Dollar',
  'PGK': 'Papua New Guinean Kina',
  'SBD': 'Solomon Islands Dollar',
  'VUV': 'Vanuatu Vatu',
  'WST': 'Samoan Tala',
  'TOP': 'Tongan Paʻanga',
  'NPR': 'Nepalese Rupee',
  'BTN': 'Bhutanese Ngultrum',
  'BDT': 'Bangladeshi Taka',
  'LKR': 'Sri Lankan Rupee',
  'MVR': 'Maldivian Rufiyaa',
  'PKR': 'Pakistani Rupee',
  'AFN': 'Afghan Afghani',
  'UZS': 'Uzbekistani Som',
  'KZT': 'Kazakhstani Tenge',
  'KGS': 'Kyrgyzstani Som',
  'TJS': 'Tajikistani Somoni',
  'TMT': 'Turkmenistani Manat',
  'AZN': 'Azerbaijani Manat',
  'GEL': 'Georgian Lari',
  'AMD': 'Armenian Dram',
  'BYN': 'Belarusian Ruble',
  'UAH': 'Ukrainian Hryvnia',
  'MDL': 'Moldovan Leu',
  'MKD': 'Macedonian Denar',
  'RSD': 'Serbian Dinar',
  'BAM': 'Bosnia-Herzegovina Convertible Mark',
  'ALL': 'Albanian Lek',
  'MNT': 'Mongolian Tugrik',
  'LAK': 'Laotian Kip',
  'KHR': 'Cambodian Riel',
  'MMK': 'Myanmar Kyat',
  'BND': 'Brunei Dollar',
  'TWD': 'Taiwan New Dollar',
  'HKD': 'Hong Kong Dollar',
  'MOP': 'Macanese Pataca',
  'KPW': 'North Korean Won',
  'JOD': 'Jordanian Dinar',
  'KWD': 'Kuwaiti Dinar',
  'BHD': 'Bahraini Dinar',
  'QAR': 'Qatari Riyal',
  'OMR': 'Omani Rial',
  'YER': 'Yemeni Rial',
  'SYP': 'Syrian Pound',
  'LBP': 'Lebanese Pound',
  'IQD': 'Iraqi Dinar',
  'IRR': 'Iranian Rial'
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