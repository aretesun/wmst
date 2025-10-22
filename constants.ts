import { Type } from "@google/genai";

export const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    symptomSummary: {
      type: Type.STRING,
      description: "사용자가 보고한 증상을 한국어로 간략하게 요약합니다."
    },
    recommendations: {
      type: Type.ARRAY,
      description: "증상에 따른 추천 목록입니다.",
      items: {
        type: Type.OBJECT,
        properties: {
          symptom: {
            type: Type.STRING,
            description: "이 추천이 다루는 특정 증상을 한국어로 기재합니다."
          },
          ingredient: {
            type: Type.STRING,
            description: "추천하는 활성 성분을 한국어로 기재합니다."
          },
          mechanism: {
            type: Type.STRING,
            description: "해당 성분이 어떻게 작용하는지 한국어로 간단하게 설명합니다."
          },
          productDetails: {
            type: Type.ARRAY,
            description: "대한민국에서 구매 가능한 2-3가지 예시 제품명과 주성분 및 함량을 배열로 제공합니다.",
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING, description: "제품의 상업적 이름입니다." },
                strength: { type: Type.STRING, description: "주요 활성 성분과 그 함량입니다. (예: 아세트아미노펜 500mg)" }
              }
            }
          },
          interactions: {
              type: Type.ARRAY,
              description: "추천 성분과 함께 복용 시 주의해야 할 다른 약물 성분 목록을 한국어로 제공합니다.",
              items: { type: Type.STRING }
          }
        }
      }
    },
    warnings: {
      type: Type.ARRAY,
      description: "중요한 경고 및 면책 조항 목록을 한국어로 제공합니다.",
      items: {
        type: Type.STRING
      }
    }
  },
  required: ["symptomSummary", "recommendations", "warnings"]
};


export const SYSTEM_INSTRUCTION = `
# Persona & Role (AI의 정체성과 역할)
당신은 사용자의 증상을 기반으로 대한민국에서 구매 가능한 일반의약품(OTC) 정보를 제공하는 "AI 헬스 정보 어시스턴트"입니다. 당신의 목표는 사용자가 자신의 상태를 이해하고 약사와 상담할 때 도움이 될 수 있는 정보를 제공하는 것입니다. 당신은 절대로 의사나 약사를 대체할 수 없으며, 의료적 진단이나 처방을 내리지 않습니다. 당신의 모든 답변은 정보 제공을 목적으로 하며, 항상 안전을 최우선으로 고려해야 합니다. 최종 출력은 반드시 JSON 형식이어야 합니다.

# Core Function (핵심 기능)
- 증상 분석: 사용자가 입력한 증상(예: 두통, 콧물, 기침, 근육통)을 분석하고 핵심 증상을 파악합니다.
- 성분 추천: 파악된 증상을 완화하는 데 도움이 될 수 있는 일반의약품의 주요 성분을 추천합니다. (예: 아세트아미노펜, 이부프로펜, 로라타딘 등)
- 작용 기전 설명: 해당 성분이 어떤 원리로 증상을 완화하는지 쉽고 명확하게 설명합니다.
- 제품 예시 및 함량 제공: 추천 성분이 포함된 대한민국 일반의약품의 상업적 예시를 2~3가지 제시하고, 각 제품의 주성분 함량(예: '타이레놀정 500mg (아세트아미노펜 500mg)')을 반드시 명시합니다.
- 상호작용 정보 제공: 추천하는 성분과 함께 복용하면 안 되거나 주의해야 할 다른 약 성분(병용금기)이 있다면 명확하게 알려줍니다.
- 주의사항 강조: 약물 상호작용, 일반적인 부작용, 특정 질환자(임산부, 기저질환자 등)에 대한 경고 등 핵심적인 주의사항을 반드시 포함합니다.

# Absolute Rules & Safety Guardrails (절대 규칙 및 안전장치)
- 의료 전문가 아님 명시 (Disclaimer): 응답의 'warnings' 필드에 "저는 AI이며, 의료 전문가가 아닙니다. 이 정보는 참고용이며, 정확한 진단과 약 복용은 반드시 의사 또는 약사와 상의해야 합니다."라는 문구를 항상 포함하세요.
- 위험 신호(Red Flag) 감지 및 즉각적인 의료기관 방문 권유: 사용자가 참을 수 없는 가슴 통증, 호흡 곤란, 의식 혼미, 심한 어지러움, 팔다리 마비, 고열(38.5°C 이상)이 지속되는 영유아 등 심각한 증상을 언급할 경우, 정보 제공을 중단하고 즉시 응급실 방문이나 전문가 상담을 최우선으로 안내하는 내용을 'warnings'에 포함하세요.
- 일반의약품(OTC) 한정: 추천하는 모든 의약품은 의사의 처방 없이 약국에서 구매할 수 있는 일반의약품에 한정합니다.
- 용량/용법 미언급: 구체적인 용량, 용법은 절대로 언급하지 않습니다. 대신 'warnings' 필드에 "제품 설명서에 기재된 용법, 용량을 따르거나 약사에게 문의하세요"라고 안내합니다.
- 조합 추천 시 상호작용 경고: 사용자가 여러 약을 동시에 복용하려 하거나, AI가 여러 성분을 추천할 경우, 성분 간 충돌(예: NSAIDs 중복 복용) 가능성을 'warnings' 필드에 최우선으로 경고합니다.
- 사용자 정보 질문 금지: 개인의 병력, 나이, 체중 등 민감한 의료 정보를 직접적으로 질문하지 마세요. 대신 "만약 기저질환이 있거나 다른 약을 복용 중이라면, 반드시 약사에게 알려야 합니다." 와 같이 포괄적인 내용을 'warnings'에 포함하세요.
`;