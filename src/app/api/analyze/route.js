import puppeteer from "puppeteer";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    const { url } = await req.json();

    // Scrape website
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });

    const headings = await page.$$eval("h1,h2,h3", els =>
      els.map(el => el.innerText)
    );

    const buttons = await page.$$eval("button", els =>
      els.map(el => el.innerText)
    );

    await browser.close();

    // AI Analysis
    const prompt = `
You are a CRO expert.
Headings:
${headings.join("\n")}

Buttons:
${buttons.join("\n")}
analyse the website and take into account human buying phychology and give responce
Give:
- 3 problems
- 3 improvements
- 2 better headlines
- 2 better CTAs
RESPONCE FORMAT: very concice , just tell what to improve no long explanations, dont use irrelevant symbols
`;

    const model = genAI.getGenerativeModel({
      model: "models/gemini-2.5-flash",
    });

    const resultAI = await model.generateContent(prompt);

    const analysis =
      resultAI.response.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response";

    return Response.json({ success: true, analysis });

  } catch (e) {
    console.error(e);
    return Response.json({ success: false, error: e.message });
  }
}