import { GoogleGenAI } from "@google/genai";
import { SYSTEM_INSTRUCTION, RESPONSE_SCHEMA } from '../constants';
import type { AiResponseData } from "../types";

const getAi = (() => {
  let ai: GoogleGenAI | null = null;
  return () => {
    if (!ai) {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY is not set in environment variables.");
      }
      ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return ai;
  };
})();

export const getMedicationInfo = async (symptoms: string): Promise<AiResponseData> => {
  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: symptoms,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3,
        topP: 0.9,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as AiResponseData;

  } catch (error) {
    console.error("Error calling Gemini API or parsing response:", error);
    const errorResponse: AiResponseData = {
        symptomSummary: "오류 발생",
        recommendations: [],
        warnings: [
            "죄송합니다. AI 응답을 생성하는 중에 오류가 발생했습니다.",
            "네트워크 연결을 확인하시거나 잠시 후 다시 시도해 주세요.",
            "문제가 지속되면 관리자에게 문의하세요."
        ]
    };
    return errorResponse;
  }
};
