import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
export const runtime="nodejs";
export const maxDuration=60;

export async function POST(req:NextRequest){
 try{
  const form=await req.formData();const file=form.get("file");
  if(!(file instanceof File))return NextResponse.json({error:"Choose a PDF or image first."},{status:400});
  if(file.size>8*1024*1024)return NextResponse.json({error:"Please choose a file smaller than 8 MB."},{status:400});
  const allowed=["application/pdf","image/png","image/jpeg","image/webp"];
  if(!allowed.includes(file.type))return NextResponse.json({error:"Supported formats: PDF, PNG, JPG and WEBP."},{status:400});
  if(!process.env.GEMINI_API_KEY)return NextResponse.json({error:"Add GEMINI_API_KEY to .env.local to enable document analysis."},{status:503});
  const bytes=Buffer.from(await file.arrayBuffer());
  const ai=new GoogleGenAI({apiKey:process.env.GEMINI_API_KEY});
  const result=await ai.models.generateContent({
   model:process.env.GEMINI_MODEL||"gemini-2.5-flash",
   contents:[{role:"user",parts:[
    {inlineData:{mimeType:file.type,data:bytes.toString("base64")}},
    {text:`Review this uploaded file as a cautious form-preparation assistant.
Return concise plain text with headings:
1. Document type (only if recognizable)
2. Visible blank or incomplete fields
3. Unclear or potentially inconsistent text
4. Suggested manual checks
Do not infer personal facts. Do not claim the application is accepted/rejected. Do not authenticate the document or make legal determinations. If this is not a form or is unreadable, say so. Remind the user to verify manually.`}
   ]}],
   config:{temperature:0.1}
  });
  return NextResponse.json({analysis:result.text||"No readable content was identified."});
 }catch(error){console.error("Document analysis API error",error);return NextResponse.json({error:"Unable to analyze this file. Try a clearer PDF or image."},{status:500});}
}