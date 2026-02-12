
import { GoogleGenAI, Type } from "@google/genai";
import { DrawResult, Suggestion, WeeklyAnalysis, GroundingSource } from "../types";

// Always use the process.env.API_KEY directly in the named parameter.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchLatestResults = async (): Promise<{ results: DrawResult[], sources: GroundingSource[] }> => {
  const today = new Date().toLocaleDateString('pt-BR');
  const yesterday = new Date(Date.now() - 86400000).toLocaleDateString('pt-BR');
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `PESQUISA URGENTE: Busque os resultados do Jogo do Bicho de SÃO PAULO (PT-SP) para HOJE (${today}). 
      Se os resultados de hoje ainda não estiverem disponíveis (dependendo do horário), busque os resultados mais recentes de ONTEM (${yesterday}).
      Procure em fontes como 'Deu no Poste SP', 'Bicho SP', 'Loto Nacional' ou 'Resultados do Bicho'.
      
      Extrações esperadas de São Paulo:
      - 11:00 (PTM-SP)
      - 14:00 (PT-SP)
      - 16:00 (PTV-SP)
      - 18:00 (PTN-SP)
      - 21:00 (Coruja-SP)
      - Federal (Quartas e Sábados)

      Extraia os milhares (4 dígitos) do 1º ao 5º prêmio de cada sorteio.
      Retorne APENAS um objeto JSON no formato:
      { "results": [ { "drawName": "PTM-SP", "date": "DD/MM/AAAA", "prizes": ["1234", "5678", "9012", "3456", "7890"] } ] }`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            results: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  drawName: { type: Type.STRING },
                  date: { type: Type.STRING },
                  prizes: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['drawName', 'prizes', 'date']
              }
            }
          }
        }
      }
    });

    // Access the .text property directly.
    const textResponse = response.text || '{"results": []}';
    const data = JSON.parse(textResponse);
    
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Fonte de Dados SP',
      uri: chunk.web?.uri || '#'
    })) || [];

    // Filter out results that might not have prizes or are malformed
    const validResults = (data.results || []).filter((r: any) => r.prizes && r.prizes.length >= 5);

    return { results: validResults, sources };
  } catch (error) {
    console.error("Erro crítico na busca de resultados:", error);
    return { results: [], sources: [] };
  }
};

export const getWeeklyAnalysisAndSuggestions = async (history: DrawResult[]): Promise<{ analysis: WeeklyAnalysis, suggestions: Suggestion[] }> => {
  try {
    const prompt = `Analise estatisticamente estes resultados recentes do Jogo do Bicho de São Paulo: ${JSON.stringify(history)}. 
    Considere a frequência dos grupos (animais) e as dezenas nos últimos dias.
    1. Identifique os 3 animais mais frequentes no 1º prêmio.
    2. Identifique os 3 animais que não saem no 1º prêmio há mais tempo (atrasados).
    3. Forneça um resumo curto da tendência atual.
    4. Sugira 3 palpites específicos: uma Milhar, uma Centena e um Grupo.
    Responda em JSON rigoroso.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: {
              type: Type.OBJECT,
              properties: {
                mostFrequentAnimals: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      count: { type: Type.NUMBER }
                    }
                  }
                },
                latelyMissingAnimals: { type: Type.ARRAY, items: { type: Type.STRING } },
                trendScore: { type: Type.NUMBER },
                summary: { type: Type.STRING }
              },
              required: ['mostFrequentAnimals', 'latelyMissingAnimals', 'trendScore', 'summary']
            },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  value: { type: Type.STRING },
                  animal: { type: Type.STRING },
                  reasoning: { type: Type.STRING }
                },
                required: ['type', 'value', 'reasoning']
              }
            }
          }
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    return {
      analysis: data.analysis || { mostFrequentAnimals: [], latelyMissingAnimals: [], trendScore: 0, summary: "Análise baseada nos dados disponíveis." },
      suggestions: data.suggestions || []
    };
  } catch (error) {
    console.error("Erro na análise:", error);
    return {
      analysis: { mostFrequentAnimals: [], latelyMissingAnimals: [], trendScore: 0, summary: "Falha ao conectar com o motor de análise." },
      suggestions: []
    };
  }
};
