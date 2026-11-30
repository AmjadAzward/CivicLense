import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { passportKnowledge } from "@/lib/knowledge";
import { z } from "zod";

export const runtime = "nodejs";
const schema = z.object({ message:z.string().trim().min(1).max(3000), language:z.enum(["English","Sinhala","Tamil"]).default("English") });

export async function POST(req:NextRequest){
 try{
  const parsed=schema.safeParse(await req.json());
  if(!parsed.success)return NextResponse.json({error:"Enter a question (up to 3,000 characters)."}, {status:400});
  const {message,language}=parsed.data;
  if(!process.env.GEMINI_API_KEY)return NextResponse.json({answer:"The AI assistant is not connected yet. Add GEMINI_API_KEY to .env.local and restart the development server. You can still use the official links below.",sources:sourceLinks()});
  const ai=new GoogleGenAI({apiKey:process.env.GEMINI_API_KEY});
  const result=await ai.models.generateContent({
   model:process.env.GEMINI_MODEL||"gemini-2.5-flash",
   contents:`You are CivicLens, a careful Sri Lankan government-service guide.
Respond in ${language}. Use simple, accessible language.
Only state factual passport requirements supported by the knowledge snapshot below. Do not invent requirements, fees, processing times, office hours, appointment availability, eligibility or legal advice.
Distinguish generally listed documents from conditional documents. Ask a short follow-up when the person's circumstances matter. If a question is outside the knowledge snapshot, say you cannot verify it and direct the user to the relevant official department.
Include the official source URLs in your answer where useful.
End with a reminder to verify the live official guidance before applying.
KNOWLEDGE SNAPSHOT:
${passportKnowledge}
USER QUESTION:
${message}`,
   config:{temperature:0.2}
  });
  return NextResponse.json({answer:result.text||"I could not prepare an answer. Please try again.",sources:sourceLinks()});
 }catch(error){console.error("Assistant API error",error);return NextResponse.json({error:"The assistant is temporarily unavailable. Please try again."},{status:500});}
}
function sourceLinks(){return [
 {title:"Official passport requirements",url:"https://www.immigration.gov.lk/pages_e.php?id=8"},
 {title:"Official application forms",url:"https://www.immigration.gov.lk/pages_e.php?id=24"}
];}