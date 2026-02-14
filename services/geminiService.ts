
import { GoogleGenAI, Type } from "@google/genai";
import { FlexiSplitOutput } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

/**
 * Define the schema for a PayHero compatible payment payload
 * to reuse in multiple places in the response schema.
 */
const payheroPayloadSchema = {
  type: Type.OBJECT,
  properties: {
    amount: { type: Type.NUMBER, description: "The amount to be paid." },
    phone_number: { type: Type.STRING, description: "The customer's phone number in international or local format." },
    reference: { type: Type.STRING, description: "A unique reference for the transaction (e.g., invoice ID + installment number)." },
    description: { type: Type.STRING, description: "A short description of the payment." },
    callback_url: { type: Type.STRING, description: "The URL where PayHero will send payment confirmations." }
  },
  required: ["amount", "phone_number", "reference", "description", "callback_url"]
};

export const generateInvoiceAI = async (
  description: string,
  businessName: string,
  customerPhone: string
): Promise<FlexiSplitOutput> => {
  const prompt = `
    ACT AS: FlexiSplit AI Invoice & Installment Engine.
    TASK: Convert the following SME natural language sales description into a structured, VAT-compliant JSON invoice and installment plan.

    INPUT DATA:
    - Description: "${description}"
    - Business Name: "${businessName}"
    - Customer Phone: "${customerPhone}"
    - Currency: KES

    RULES:
    1. EXTRACT: Product/service, quantity, and unit price.
    2. DEPOSIT: Identify if a deposit was mentioned. If not, assume 0.
    3. TAX: Calculate 16% VAT if "VAT inclusive" or "plus VAT" is mentioned. If inclusive, the total stays same, subtotal is Total/1.16.
    4. INSTALLMENTS: 
       - Default to 3 monthly payments if duration isn't specified.
       - Calculate installment_amount = (total - deposit) / duration.
       - Generate specific due dates starting from 30 days from today.
    5. RISK ASSESSMENT:
       - Score 0-100.
       - HIGH RISK if Deposit < 20% or Total > 150k.
       - MEDIUM RISK if Duration > 6 months.
    6. PAYHERO PAYLOADS: Generate payloads for the deposit and each installment following the PayHero format.
    7. FORMAT: Return ONLY valid JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            invoice: {
              type: Type.OBJECT,
              properties: {
                invoice_id: { type: Type.STRING },
                business_name: { type: Type.STRING },
                customer_phone: { type: Type.STRING },
                currency: { type: Type.STRING },
                line_items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      description: { type: Type.STRING },
                      quantity: { type: Type.NUMBER },
                      unit_price: { type: Type.NUMBER },
                      total: { type: Type.NUMBER }
                    },
                    required: ["description", "quantity", "unit_price", "total"]
                  }
                },
                subtotal: { type: Type.NUMBER },
                tax: { type: Type.NUMBER },
                total_amount: { type: Type.NUMBER },
                deposit_paid: { type: Type.NUMBER },
                remaining_balance: { type: Type.NUMBER }
              },
              required: ["invoice_id", "business_name", "customer_phone", "currency", "line_items", "total_amount", "deposit_paid", "remaining_balance"]
            },
            installment_plan: {
              type: Type.OBJECT,
              properties: {
                duration_months: { type: Type.NUMBER },
                installment_amount: { type: Type.NUMBER },
                schedule: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      due_date: { type: Type.STRING },
                      amount: { type: Type.NUMBER },
                      status: { type: Type.STRING },
                      payment_link_payload: payheroPayloadSchema
                    },
                    required: ["due_date", "amount", "status", "payment_link_payload"]
                  }
                }
              },
              required: ["duration_months", "installment_amount", "schedule"]
            },
            risk_assessment: {
              type: Type.OBJECT,
              properties: {
                risk_level: { type: Type.STRING },
                risk_score: { type: Type.NUMBER },
                reasoning: { type: Type.STRING },
                recommendations: { type: Type.STRING }
              },
              required: ["risk_level", "risk_score", "reasoning", "recommendations"]
            },
            compliance_controls: {
              type: Type.OBJECT,
              properties: {
                auto_reminder: { type: Type.BOOLEAN },
                late_fee_enabled: { type: Type.BOOLEAN },
                service_lock_enabled: { type: Type.BOOLEAN }
              },
              required: ["auto_reminder", "late_fee_enabled", "service_lock_enabled"]
            },
            payhero_payloads: {
              type: Type.OBJECT,
              properties: {
                deposit_payment_link: payheroPayloadSchema,
                installment_links: {
                  type: Type.ARRAY,
                  items: payheroPayloadSchema
                }
              },
              required: ["deposit_payment_link", "installment_links"]
            }
          },
          required: ["invoice", "installment_plan", "risk_assessment", "compliance_controls", "payhero_payloads"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Service Error:", error);
    throw error;
  }
};
