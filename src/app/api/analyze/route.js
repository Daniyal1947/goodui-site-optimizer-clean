import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const body = await req.json();
    const url = body.url;

    // ✅ Validate input
    if (!url) {
      return Response.json({
        success: false,
        error: "URL is required",
      });
    }

    // ✅ Better structured prompt
    const prompt = `
You are a CRO (Conversion Rate Optimization) expert.

Analyze this website based on this URL:
${url}

Respond in this exact format:

Problems:
- ...
- ...
- ...

Improvements:
- ...
- ...
- ...

Better Headlines:
- ...
- ...

Better CTAs:
- ...
- ...
final responce output: be very very concise focus on providing suggestions only dont put irrevelant things in answer
`;

    const model = genAI.getGenerativeModel({
      model: "models/gemini-2.5-flash",
    });

    const result = await model.generateContent(prompt);

    // ✅ Safe extraction
    const text =
      result?.response?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return Response.json({
        success: false,
        error: "AI did not return a response",
      });
    }

    return Response.json({
      success: true,
      analysis: text,
    });

  } catch (error) {
    console.error("API ERROR:", error);

    return Response.json({
      success: false,
      error: "Server error. Please try again.",
    });
  }
}