import { useState } from 'react';
import { usePopularCurrencies, useExchangeRate, formatCurrency, getCurrencyName } from '../hooks/use-currency';
import { useLanguage } from '../contexts/LanguageContext';
import { TrendingUp, TrendingDown, Calculator, RefreshCw, Globe } from 'lucide-react';
import { AllCurrenciesModal } from './AllCurrenciesModal';

export function CurrencyWidget() {
  const { language } = useLanguage();
  const [selectedBase, setSelectedBase] = useState('USD');
  const [selectedTarget, setSelectedTarget] = useState('EUR');
  const [amount, setAmount] = useState(1);
  const [showAllCurrencies, setShowAllCurrencies] = useState(false);

  const { data: popularRates, isLoading: isLoadingPopular, refetch: refetchPopular } = usePopularCurrencies();
  const { data: exchangeRate, isLoading: isLoadingRate, refetch: refetchRate } = useExchangeRate(selectedBase, selectedTarget, amount);

  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'RUB', 'CNY', 'CAD', 'AUD'];

  const texts = {
    en: {
      title: 'Currency Exchange',
      popular: 'Popular Rates',
      convert: 'Convert',
      from: 'From',
      to: 'To',
      amount: 'Amount',
      result: 'Result',
      asOf: 'As of',
      refresh: 'Refresh',
      allCurrencies: 'All World Currencies'
    },
    ru: {
      title: 'Обмен валют',
      popular: 'Популярные курсы',
      convert: 'Конвертер',
      from: 'Из',
      to: 'В',
      amount: 'Сумма',
      result: 'Результат',
      asOf: 'На',
      refresh: 'Обновить',
      allCurrencies: 'Все мировые валюты'
    }
  };

  const t = texts[language];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          {t.title}
        </h3>
        <button
          onClick={() => {
            refetchPopular();
            refetchRate();
          }}
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          data-testid="refresh-currency"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Currency Converter */}
      <div className="space-y-3">
        <h4 className="font-medium text-gray-800 dark:text-gray-200">{t.convert}</h4>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">{t.from}</label>
            <select
              value={selectedBase}
              onChange={(e) => setSelectedBase(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              data-testid="select-base-currency"
            >
              {currencies.map(currency => (
                <option key={currency} value={currency}>
                  {currency} - {getCurrencyName(currency)}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">{t.to}</label>
            <select
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              data-testid="select-target-currency"
            >
              {currencies.map(currency => (
                <option key={currency} value={currency}>
                  {currency} - {getCurrencyName(currency)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">{t.amount}</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value) || 1)}
            min="0.01"
            step="0.01"
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            data-testid="input-amount"
          />
        </div>

        {/* Conversion Result */}
        {isLoadingRate ? (
          <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-md">
            <div className="animate-pulse flex space-x-4">
              <div className="rounded-full bg-gray-300 h-4 w-4"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              </div>
            </div>
          </div>
        ) : exchangeRate ? (
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-200 dark:border-blue-800">
            <div className="text-lg font-semibold text-blue-900 dark:text-blue-100" data-testid="conversion-result">
              {formatCurrency(amount, selectedBase)} = {formatCurrency(exchangeRate.converted || 0, selectedTarget)}
            </div>
            <div className="text-sm text-blue-600 dark:text-blue-300">
              1 {selectedBase} = {exchangeRate.rate.toFixed(4)} {selectedTarget}
            </div>
            <div className="text-xs text-blue-500 dark:text-blue-400 mt-1">
              {t.asOf} {exchangeRate.date}
            </div>
          </div>
        ) : null}
      </div>

      {/* Popular Rates */}
      <div className="space-y-3">
        <h4 className="font-medium text-gray-800 dark:text-gray-200">{t.popular}</h4>
        
        {isLoadingPopular ? (
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse flex items-center justify-between p-2">
                <div className="flex items-center space-x-3">
                  <div className="rounded-full bg-gray-300 h-6 w-6"></div>
                  <div className="h-4 bg-gray-300 rounded w-16"></div>
                </div>
                <div className="h-4 bg-gray-300 rounded w-20"></div>
              </div>
            ))}
          </div>
        ) : popularRates?.rates ? (
          <div className="space-y-2" data-testid="popular-rates">
            {popularRates.rates.slice(0, 6).map((rate) => (
              <div key={rate.currency} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700">
                <div className="flex items-center space-x-2">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {popularRates.base}/{rate.currency}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {getCurrencyName(rate.currency)}
                  </span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {rate.rate.toFixed(4)}
                  </div>
                  {rate.change24h !== undefined && (
                    <div className={`text-xs flex items-center ${
                      rate.change24h > 0 ? 'text-green-600' : rate.change24h < 0 ? 'text-red-600' : 'text-gray-500'
                    }`}>
                      {rate.change24h > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : rate.change24h < 0 ? <TrendingDown className="w-3 h-3 mr-1" /> : null}
                      {Math.abs(rate.change24h).toFixed(2)}%
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : null}
        
        {popularRates?.timestamp && (
          <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
            {t.asOf} {popularRates.timestamp}
          </div>
        )}

        {/* All Currencies Button */}
        <button
          onClick={() => setShowAllCurrencies(true)}
          className="w-full mt-3 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
          data-testid="show-all-currencies"
        >
          <Globe className="w-4 h-4" />
          {t.allCurrencies}
        </button>
      </div>

      {/* All Currencies Modal */}
      <AllCurrenciesModal 
        isOpen={showAllCurrencies}
        onClose={() => setShowAllCurrencies(false)}
      />
    </div>
  );
}