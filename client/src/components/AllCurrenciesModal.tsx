import { useState } from 'react';
import { useAllWorldCurrencies, useMajorCurrencies, formatCurrency, getCurrencyName } from '../hooks/use-currency';
import { useLanguage } from '../contexts/LanguageContext';
import { X, Globe, List, Search, RefreshCw } from 'lucide-react';

interface AllCurrenciesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AllCurrenciesModal({ isOpen, onClose }: AllCurrenciesModalProps) {
  const { language } = useLanguage();
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [viewMode, setViewMode] = useState<'major' | 'all'>('major');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: majorRates, isLoading: isLoadingMajor, refetch: refetchMajor } = useMajorCurrencies(baseCurrency);
  const { data: allRates, isLoading: isLoadingAll, refetch: refetchAll } = useAllWorldCurrencies(baseCurrency);

  const texts = {
    en: {
      title: 'World Currencies',
      major: 'Major Currencies',
      all: 'All Currencies',
      baseCurrency: 'Base Currency',
      search: 'Search currencies...',
      rate: 'Rate',
      name: 'Currency',
      loading: 'Loading...',
      close: 'Close',
      refresh: 'Refresh',
      showingResults: 'Showing {count} currencies'
    },
    ru: {
      title: 'Мировые валюты',
      major: 'Основные валюты',
      all: 'Все валюты',
      baseCurrency: 'Базовая валюта',
      search: 'Поиск валют...',
      rate: 'Курс',
      name: 'Валюта',
      loading: 'Загрузка...',
      close: 'Закрыть',
      refresh: 'Обновить',
      showingResults: 'Показано валют: {count}'
    }
  };

  const t = texts[language];

  const currentData = viewMode === 'all' ? allRates : majorRates;
  const isLoading = viewMode === 'all' ? isLoadingAll : isLoadingMajor;
  const refetch = viewMode === 'all' ? refetchAll : refetchMajor;

  // Filter currencies based on search term
  const filteredCurrencies = currentData?.rates?.filter(rate => {
    const currencyName = getCurrencyName(rate.currency).toLowerCase();
    const currencyCode = rate.currency.toLowerCase();
    const search = searchTerm.toLowerCase();
    return currencyName.includes(search) || currencyCode.includes(search);
  }) || [];

  const baseCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'RUB', 'CAD', 'AUD'];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Globe className="w-6 h-6" />
            {t.title}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => refetch()}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              disabled={isLoading}
            >
              <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 space-y-4">
          <div className="flex flex-wrap gap-4">
            {/* Base Currency Selector */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {t.baseCurrency}
              </label>
              <select
                value={baseCurrency}
                onChange={(e) => setBaseCurrency(e.target.value)}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {baseCurrencies.map(currency => (
                  <option key={currency} value={currency}>
                    {currency} - {getCurrencyName(currency)}
                  </option>
                ))}
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                View Mode
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode('major')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
                    viewMode === 'major'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <List className="w-4 h-4" />
                  {t.major}
                </button>
                <button
                  onClick={() => setViewMode('all')}
                  className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
                    viewMode === 'all'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  {t.all}
                </button>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder={t.search}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>

          {/* Results count */}
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {t.showingResults.replace('{count}', filteredCurrencies.length.toString())}
          </p>
        </div>

        {/* Currency List */}
        <div className="flex-1 overflow-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="text-gray-500 dark:text-gray-400">{t.loading}</div>
            </div>
          ) : (
            <div className="grid gap-3">
              {filteredCurrencies.map((rate) => (
                <div
                  key={rate.currency}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-8 bg-blue-100 dark:bg-blue-900 rounded flex items-center justify-center">
                      <span className="text-xs font-bold text-blue-800 dark:text-blue-200">
                        {rate.currency}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        {getCurrencyName(rate.currency)}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {rate.currency}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(rate.rate, rate.currency)}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      per 1 {baseCurrency}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {currentData?.timestamp && (
                <>
                  {language === 'ru' ? 'Обновлено:' : 'Updated:'} {new Date(currentData.timestamp).toLocaleString(language === 'ru' ? 'ru-RU' : 'en-US')}
                </>
              )}
            </div>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              {t.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}