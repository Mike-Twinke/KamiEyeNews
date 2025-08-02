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
      // Use top-headlines for general/category news
      endpoint = `${NEWS_API_BASE_URL}/top-headlines`;
      params = new URLSearchParams({
        ...baseParams,
        sortBy: sortBy
      });

      // Add category and language for top-headlines
      if (category) {
        // Map frontend categories to API categories
        const categoryMap: Record<string, string> = {
          'technology': 'technology',
          'world': 'general', 
          'sports': 'sports',
          'business': 'business'
        };
        const apiCategory = categoryMap[category] || category;
        params.set('category', apiCategory);
      }
      
      // Set language or country for Russian content
      if (language === 'ru') {
        params.set('country', 'ru');
      } else {
        params.set('language', language);
      }
    }

    const response = await fetch(`${endpoint}?${params}`);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`News API error: ${response.status} - ${errorText}`);
      throw new Error(`News API error: ${response.status}`);
    }

    const data = await response.json();
    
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
    return [];
  }
}

export async function getRecommendedNews(language: 'en' | 'ru' = 'en'): Promise<NewsArticle[]> {
  const categories = ['technology', 'business', 'science', 'sports', 'health'];
  const articlesPerCategory = 2;
  
  try {
    const promises = categories.map(category =>
      searchNews({
        category,
        language,
        pageSize: articlesPerCategory,
        sortBy: 'popularity'
      })
    );

    const results = await Promise.all(promises);
    return results.flat().slice(0, 10); // Limit to 10 total articles
  } catch (error) {
    console.error('Error fetching recommended news:', error);
    return [];
  }
}

export async function getTrendingNews(language: 'en' | 'ru' = 'en'): Promise<NewsArticle[]> {
  return searchNews({
    language,
    pageSize: 20,
    sortBy: 'popularity'
  });
}
