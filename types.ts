export interface AiResponseData {
  symptomSummary: string;
  recommendations: {
    symptom: string;
    ingredient: string;
    mechanism: string;
    productDetails: {
      name: string;
      strength: string;
    }[];
    interactions: string[];
  }[];
  warnings: string[];
}
