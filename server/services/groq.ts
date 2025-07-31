import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || process.env.GROQ_API_KEY_ENV_VAR || "default_key"
});

export interface NewsQueryAnalysis {
  intent: 'news_search' | 'general_chat' | 'unclear';
  keywords: string[];
  category?: string;
  language: 'en' | 'ru';
  timeframe?: 'recent' | 'today' | 'week' | 'month';
}

export async function analyzeNewsQueryGroq(query: string, language: 'en' | 'ru' = 'en'): Promise<NewsQueryAnalysis> {
  try {
    const systemPrompt = language === 'ru' 
      ? `Ты эксперт по анализу новостных запросов. Проанализируй пользовательский запрос и определи:
1. intent: является ли это поиском новостей ('news_search'), общим чатом ('general_chat') или неясно ('unclear')
2. keywords: ключевые слова для поиска новостей (массив строк)
3. category: категория новостей если определена (tech, sports, world, business, health, science, entertainment)
4. language: язык запроса ('en' или 'ru')
5. timeframe: временные рамки если указаны ('recent', 'today', 'week', 'month')

Отвечай в JSON формате.`
      : `You are an expert at analyzing news queries. Analyze the user query and determine:
1. intent: whether this is a news search ('news_search'), general chat ('general_chat'), or unclear ('unclear')
2. keywords: key terms for news search (array of strings)
3. category: news category if identifiable (tech, sports, world, business, health, science, entertainment)
4. language: query language ('en' or 'ru')
5. timeframe: time scope if specified ('recent', 'today', 'week', 'month')

Respond in JSON format.`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: query
        }
      ],
      model: "llama-3.1-70b-versatile", // Best model for understanding context
      response_format: { type: "json_object" },
      max_tokens: 200,
      temperature: 0.1,
    });

    const result = JSON.parse(completion.choices[0]?.message?.content || '{}');
    
    return {
      intent: result.intent || 'unclear',
      keywords: result.keywords || [],
      category: result.category,
      language: result.language || language,
      timeframe: result.timeframe
    };
  } catch (error) {
    console.error('Error analyzing news query with Groq:', error);
    return {
      intent: 'unclear',
      keywords: [query],
      language
    };
  }
}

export async function generateNewsResponseGroq(query: string, articles: any[], language: 'en' | 'ru' = 'en'): Promise<string> {
  try {
    const systemPrompt = language === 'ru'
      ? `Ты умный новостной помощник KAMI-EYE. Создай краткий и информативный ответ на запрос пользователя, основываясь на предоставленных новостных статьях. Будь дружелюбным и полезным. Отвечай на русском языке.`
      : `You are KAMI-EYE, a smart news assistant. Create a brief and informative response to the user's query based on the provided news articles. Be friendly and helpful. Respond in English.`;

    const articlesText = articles.map(article => 
      `Title: ${article.title}\nSource: ${article.source}\nDescription: ${article.description || ''}`
    ).join('\n\n');

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: `User query: ${query}\n\nNews articles:\n${articlesText}`
        }
      ],
      model: "llama-3.1-70b-versatile",
      max_tokens: 300,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || (language === 'ru' ? 'Извините, не могу обработать ваш запрос в данный момент.' : 'Sorry, I cannot process your request at the moment.');
  } catch (error) {
    console.error('Error generating news response with Groq:', error);
    return language === 'ru' ? 'Произошла ошибка при обработке вашего запроса.' : 'An error occurred while processing your request.';
  }
}