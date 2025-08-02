import { NewsArticle } from "@shared/schema";

const NEWS_API_KEY = process.env.NEWS_API_KEY || process.env.NEWS_API_KEY_ENV_VAR || "default_key";
const NEWS_API_BASE_URL = "https://newsapi.org/v2";

export interface NewsSearchOptions {
  keywords?: string[];
  category?: string;
  language?: 'en' | 'ru';
  pageSize?: number;
  sortBy?: 'relevancy' | 'popularity' | 'publishedAt';
}

export async function searchNews(options: NewsSearchOptions): Promise<NewsArticle[]> {
  try {
    const {
      keywords = [],
      category,
      language = 'en',
      pageSize = 10,
      sortBy = 'publishedAt'
    } = options;

    const baseParams = {
      apiKey: NEWS_API_KEY,
      pageSize: pageSize.toString(),
    };

    let endpoint: string;
    let params: URLSearchParams;

    if (keywords.length > 0) {
      // Use everything endpoint for keyword search
      endpoint = `${NEWS_API_BASE_URL}/everything`;
      params = new URLSearchParams({
        ...baseParams,
        q: keywords.join(' OR '),
        sortBy: sortBy
      });
    } else {
      // Use different strategy for Russian and English
      if (language === 'ru') {
        // For Russian: use everything endpoint with category as keyword since country+category often returns empty
        if (category) {
          endpoint = `${NEWS_API_BASE_URL}/everything`;
          const categoryKeywords: Record<string, string> = {
            'technology': 'технологии OR tech OR IT',
            'world': 'мир OR world OR international',
            'sports': 'спорт OR sport OR football',
            'business': 'бизнес OR business OR экономика'
          };
          const searchQuery = categoryKeywords[category] || category;
          params = new URLSearchParams({
            ...baseParams,
            q: searchQuery,
            language: 'ru',
            sortBy: 'publishedAt'
          });
        } else {
          // General Russian news
          endpoint = `${NEWS_API_BASE_URL}/top-headlines`;
          params = new URLSearchParams({
            ...baseParams,
            country: 'ru',
            sortBy: sortBy
          });
        }
      } else {
        // Use top-headlines for English/other languages
        endpoint = `${NEWS_API_BASE_URL}/top-headlines`;
        params = new URLSearchParams({
          ...baseParams,
          sortBy: sortBy
        });

        if (category) {
          const categoryMap: Record<string, string> = {
            'technology': 'technology',
            'world': 'general', 
            'sports': 'sports',
            'business': 'business'
          };
          const apiCategory = categoryMap[category] || category;
          params.set('category', apiCategory);
        }
        
        params.set('language', language);
      }
    }

    const fullUrl = `${endpoint}?${params}`;
    console.log(`Fetching news from: ${fullUrl}`);
    
    const response = await fetch(fullUrl);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`News API error: ${response.status} - ${errorText}`);
      throw new Error(`News API error: ${response.status}`);
    }

    const data = await response.json();
    console.log(`News API response: ${data.totalResults} articles found`);
    
    return data.articles?.map((article: any) => ({
      id: `${Date.now()}-${Math.random()}`,
      title: article.title || '',
      description: article.description || '',
      content: article.content || '',
      source: article.source?.name || 'Unknown',
      url: article.url || '',
      imageUrl: article.urlToImage || '',
      publishedAt: new Date(article.publishedAt || Date.now()),
      category: category || 'general',
      language: language,
      createdAt: new Date()
    })) || [];
  } catch (error) {
    console.error('Error fetching news:', error);
    
    // Return informative error message for rate limiting
    if (error.message.includes('429')) {
      console.log('NEWS API RATE LIMITED: Please wait or upgrade API plan');
    }
    
    return [];
  }
}

export async function getRecommendedNews(language: 'en' | 'ru' = 'en'): Promise<NewsArticle[]> {
  const categories = ['technology', 'business', 'science', 'sports', 'health', 'entertainment'];
  const articlesPerCategory = 2;
  
  // Add world news from different regions for variety
  const worldKeywords = language === 'ru' ? 
    ['мир', 'международные новости', 'глобальные события', 'Европа', 'Азия', 'Америка'] :
    ['world', 'international', 'global', 'Europe', 'Asia', 'America', 'breaking news'];
  
  try {
    // Get category news
    const categoryPromises = categories.map(category =>
      searchNews({
        category,
        language,
        pageSize: articlesPerCategory,
        sortBy: Math.random() > 0.5 ? 'publishedAt' : 'popularity'
      })
    );

    // Get international news with varied keywords
    const worldPromises = worldKeywords.slice(0, 3).map(keyword =>
      searchNews({
        keywords: [keyword],
        language,
        pageSize: 2,
        sortBy: 'publishedAt'
      })
    );

    const [categoryResults, worldResults] = await Promise.all([
      Promise.all(categoryPromises),
      Promise.all(worldPromises)
    ]);
    
    const allArticles = [...categoryResults.flat(), ...worldResults.flat()];
    
    // Shuffle articles and return 15 diverse ones
    const shuffled = allArticles.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 15);
  } catch (error) {
    console.error('Error fetching recommended news:', error);
    return [];
  }
}

export async function getTrendingNews(language: 'en' | 'ru' = 'en'): Promise<NewsArticle[]> {
  // Get trending news from multiple sources and regions
  const trendingKeywords = language === 'ru' ? 
    ['трендинг', 'популярное', 'вирусное', 'горячие новости', 'обсуждаемое'] :
    ['trending', 'viral', 'popular', 'hot news', 'breaking', 'latest'];
  
  const promises = [
    // General trending
    searchNews({
      language,
      pageSize: 10,
      sortBy: 'popularity'
    }),
    // Keyword-based trending
    ...trendingKeywords.slice(0, 2).map(keyword =>
      searchNews({
        keywords: [keyword],
        language,
        pageSize: 5,
        sortBy: 'publishedAt'
      })
    )
  ];

  const results = await Promise.all(promises);
  const allArticles = results.flat();
  
  // Remove duplicates and shuffle
  const uniqueArticles = allArticles.filter((article, index, arr) => 
    arr.findIndex(a => a.title === article.title) === index
  );
  
  return uniqueArticles.sort(() => Math.random() - 0.5).slice(0, 20);
}
