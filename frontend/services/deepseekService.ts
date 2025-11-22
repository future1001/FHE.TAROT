import { TarotCard, SpreadType, Language } from '../types';

/**
 * DeepSeek AI Service for Tarot Readings
 * Uses DeepSeek API for mystical tarot card interpretations
 */

const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || '';

interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface DeepSeekRequest {
  model: string;
  messages: DeepSeekMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

interface DeepSeekResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

/**
 * Generate tarot reading using DeepSeek AI
 * @param cards Array of drawn tarot cards
 * @param spread Type of spread
 * @param lang Language preference
 * @returns AI-generated interpretation
 */
export async function generateDeepSeekReading(
  cards: TarotCard[],
  spread: SpreadType,
  lang: Language
): Promise<string> {
  // Check if API key is available
  if (!API_KEY || API_KEY === 'PLACEHOLDER_API_KEY') {
    console.warn('⚠️ DeepSeek API key not configured. Using fallback.');
    return generateFallbackReading(cards, spread, lang);
  }

  try {
    console.log('🔮 Calling DeepSeek AI for tarot interpretation...');

    // Prepare card information
    const cardNames = cards.map(c => lang === 'zh' ? c.name_cn || c.name : c.name);
    const cardDescriptions = cards.map((c, i) => {
      const name = lang === 'zh' ? c.name_cn || c.name : c.name;
      const position = getCardPosition(i, spread, lang);
      return `${position}: ${name}`;
    }).join('\n');

    // Create system prompt
    const systemPrompt = createSystemPrompt(lang);

    // Create user prompt
    const userPrompt = createUserPrompt(cardDescriptions, spread, lang);

    // Make API request
    const response = await callDeepSeekAPI(systemPrompt, userPrompt);

    console.log('✅ DeepSeek interpretation received');
    return response;

  } catch (error: any) {
    console.error('❌ DeepSeek API Error:', error);
    console.error('Error details:', error.message || error);

    // Return fallback on error
    return generateFallbackReading(cards, spread, lang);
  }
}

/**
 * Call DeepSeek API
 */
async function callDeepSeekAPI(
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const requestBody: DeepSeekRequest = {
    model: 'deepseek-chat',
    messages: [
      {
        role: 'system',
        content: systemPrompt
      },
      {
        role: 'user',
        content: userPrompt
      }
    ],
    temperature: 0.8,
    max_tokens: 500,
    stream: false
  };

  const response = await fetch(DEEPSEEK_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${API_KEY}`
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek API error: ${response.status} - ${errorText}`);
  }

  const data: DeepSeekResponse = await response.json();

  if (!data.choices || data.choices.length === 0) {
    throw new Error('No response from DeepSeek API');
  }

  return data.choices[0].message.content.trim();
}

/**
 * Create system prompt for DeepSeek
 */
function createSystemPrompt(lang: Language): string {
  if (lang === 'zh') {
    return `你是一位神秘的塔罗牌占卜师，拥有数百年的占卜经验。你的解读风格神秘、诗意，带有古老东方智慧的韵味。

你的任务：
1. 根据抽到的塔罗牌，提供深刻而富有洞察力的解读
2. 使用神秘、优雅的中文表达，类似武侠小说或道家典籍的语调
3. 关注命运与自由意志的交织，光明与阴影的平衡
4. 解读应该简洁有力，在100字以内
5. 避免过于直白，要有一定的隐喻和象征意义

重要：你的回答应该只包含塔罗解读本身，不要有额外的寒暄或解释。直接开始解读。`;
  } else {
    return `You are a mystical tarot reader with centuries of experience in the esoteric arts. Your reading style is ethereal, poetic, and deeply insightful.

Your task:
1. Provide profound interpretations based on the drawn tarot cards
2. Use mystical, elegant English with a timeless, otherworldly tone
3. Focus on the interplay between fate and free will, light and shadow
4. Keep the reading concise yet powerful, under 100 words
5. Avoid being too literal - use metaphor and symbolism

Important: Your response should contain only the tarot reading itself. No greetings or explanations. Begin the reading directly.`;
  }
}

/**
 * Create user prompt with card details
 */
function createUserPrompt(
  cardDescriptions: string,
  spread: SpreadType,
  lang: Language
): string {
  const spreadName = getSpreadName(spread, lang);

  if (lang === 'zh') {
    return `我进行了一次"${spreadName}"占卜，抽到了以下牌：

${cardDescriptions}

请为我解读这些牌的含义。记住：
- 保持神秘和诗意的语调
- 100字以内
- 关注命运、选择、与内心的指引
- 直接开始解读，不要有开场白`;
  } else {
    return `I performed a "${spreadName}" tarot reading and drew these cards:

${cardDescriptions}

Please interpret these cards for me. Remember:
- Maintain a mystical and poetic tone
- Under 100 words
- Focus on fate, choice, and inner guidance
- Begin the reading directly without preamble`;
  }
}

/**
 * Get card position name based on spread
 */
function getCardPosition(index: number, spread: SpreadType, lang: Language): string {
  if (spread === SpreadType.ONE_CARD) {
    return lang === 'zh' ? '卡牌' : 'Card';
  }

  if (spread === SpreadType.THREE_CARD) {
    const positions = lang === 'zh'
      ? ['过去', '现在', '未来']
      : ['Past', 'Present', 'Future'];
    return positions[index] || `Card ${index + 1}`;
  }

  if (spread === SpreadType.LOVE) {
    const positions = lang === 'zh'
      ? ['你的内心', '对方的感受', '关系的未来']
      : ['Your Heart', "Their Feelings", 'Future of Relationship'];
    return positions[index] || `Card ${index + 1}`;
  }

  if (spread === SpreadType.WEALTH) {
    const positions = lang === 'zh'
      ? ['当前财运', '机遇与挑战', '未来走向']
      : ['Current Fortune', 'Opportunities & Challenges', 'Future Path'];
    return positions[index] || `Card ${index + 1}`;
  }

  return `Card ${index + 1}`;
}

/**
 * Get spread name in specified language
 */
function getSpreadName(spread: SpreadType, lang: Language): string {
  const names = {
    [SpreadType.ONE_CARD]: lang === 'zh' ? '单卡洞察' : 'One Card Insight',
    [SpreadType.THREE_CARD]: lang === 'zh' ? '三卡时间流' : 'Three Card Spread',
    [SpreadType.LOVE]: lang === 'zh' ? '爱情占卜' : 'Love Reading',
    [SpreadType.WEALTH]: lang === 'zh' ? '财富占卜' : 'Wealth Reading'
  };

  return names[spread] || 'Tarot Reading';
}

/**
 * Generate fallback reading when API is unavailable
 */
function generateFallbackReading(
  cards: TarotCard[],
  spread: SpreadType,
  lang: Language
): string {
  const cardNames = cards.map(c => lang === 'zh' ? c.name_cn || c.name : c.name);

  if (lang === 'zh') {
    if (cards.length === 1) {
      return `${cardNames[0]}于星空中显现，如同命运之镜映照你的内心。此卡象征着当下的能量流转，预示着新的开始与选择的时刻。倾听内心深处的声音，答案早已存于你的灵魂之中。`;
    } else {
      const positions = getCardPositions(spread, lang);
      const cardList = cardNames.map((name, i) => `${positions[i]}显现${name}`).join('，');
      return `${cardList}。这些牌面在命运之轮上交织，编织着过去的因果、当下的抉择与未来的可能。光明与阴影共舞，而你手握选择之钥。顺应内心的指引，方能窥见真理。`;
    }
  } else {
    if (cards.length === 1) {
      return `${cardNames[0]} emerges from the cosmic tapestry, a mirror reflecting your inner truth. This card embodies the flowing energy of the present moment, heralding new beginnings and choices. Listen to your soul's whisper—the answers dwell within.`;
    } else {
      const positions = getCardPositions(spread, lang);
      const cardList = cardNames.map((name, i) => `${positions[i]} reveals ${name}`).join(', ');
      return `${cardList}. These cards dance upon fate's wheel, weaving together past karma, present choices, and future possibilities. Light and shadow intertwine, while you hold the key to your path. Trust your inner compass to glimpse the truth.`;
    }
  }
}

/**
 * Get card position names for fallback
 */
function getCardPositions(spread: SpreadType, lang: Language): string[] {
  if (spread === SpreadType.THREE_CARD) {
    return lang === 'zh' ? ['过去', '现在', '未来'] : ['the Past', 'the Present', 'the Future'];
  }
  if (spread === SpreadType.LOVE) {
    return lang === 'zh' ? ['你的心', '对方', '缘分'] : ['Your Heart', 'Their Soul', 'Your Bond'];
  }
  if (spread === SpreadType.WEALTH) {
    return lang === 'zh' ? ['当下', '转机', '前路'] : ['the Now', 'the Turning Point', 'the Path Ahead'];
  }
  return lang === 'zh' ? ['第一张', '第二张', '第三张'] : ['First', 'Second', 'Third'];
}

/**
 * Legacy export for backward compatibility
 */
export const generateReading = generateDeepSeekReading;
