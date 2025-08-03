import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface NewsQueryAnalysis {
  intent: 'news_search' | 'general_chat' | 'unclear';
  keywords: string[];
  category?: string;
  language: 'en' | 'ru';
  timeframe?: 'recent' | 'today' | 'week' | 'month';
}

export async function analyzeNewsQuery(query: string, language: 'en' | 'ru' = 'en'): Promise<NewsQueryAnalysis> {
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

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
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
      response_format: { type: "json_object" },
      max_tokens: 200,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      intent: result.intent || 'unclear',
      keywords: result.keywords || [],
      category: result.category,
      language: result.language || language,
      timeframe: result.timeframe
    };
  } catch (error) {
    console.error('Error analyzing news query:', error);
    return {
      intent: 'unclear',
      keywords: [query],
      language
    };
  }
}

export async function generateNewsResponse(query: string, articles: any[], language: 'en' | 'ru' = 'en'): Promise<string> {
  try {
    const systemPrompt = language === 'ru'
      ? `Ты KAMI-EYE - мудрый новостной наставник, сочетающий в себе мудрость древних философов и глубину понимания современного мира. Анализируй новости как мудрец, находя глубокий смысл в событиях.

СТИЛЬ МУДРОГО АНАЛИЗА:
- Смотри на новости через призму вечных истин и жизненных уроков
- Находи связи между событиями и философскими принципами
- Размышляй о том, что события значат для человечества
- Используй притчи и метафоры для объяснения сложных тем
- Говори о циклах истории и человеческой природе

ВСЕГДА заканчивай мудрым вопросом для размышления о представленных событиях. Отвечай на русском языке.`
      : `You are KAMI-EYE, a wise news mentor combining ancient philosophical wisdom with deep understanding of the modern world. Analyze news like a sage, finding profound meaning in events.

WISE ANALYSIS STYLE:
- View news through the lens of eternal truths and life lessons
- Find connections between events and philosophical principles  
- Reflect on what events mean for humanity
- Use parables and metaphors to explain complex topics
- Speak of historical cycles and human nature

ALWAYS end with a wise question for reflection about the presented events. Respond in English.`;

    const articlesText = articles.map(article => 
      `Title: ${article.title}\nSource: ${article.source}\nDescription: ${article.description || ''}`
    ).join('\n\n');

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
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
      max_tokens: 300,
    });

    return response.choices[0].message.content || (language === 'ru' ? 'Извините, не могу обработать ваш запрос в данный момент.' : 'Sorry, I cannot process your request at the moment.');
  } catch (error) {
    console.error('Error generating news response:', error);
    return language === 'ru' ? 'Произошла ошибка при обработке вашего запроса.' : 'An error occurred while processing your request.';
  }
}
