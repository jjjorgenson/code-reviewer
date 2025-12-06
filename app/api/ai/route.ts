import { NextRequest, NextResponse } from 'next/server';
import { getAI } from '@/lib/ai';
import type { ChatParams } from '@/lib/ai/types';

// Use Node.js runtime for OpenAI SDK compatibility
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body: ChatParams = await request.json();

    // Validate required fields
    if (!body.context || !body.messages) {
      return NextResponse.json(
        { error: 'Missing required fields: context and messages' },
        { status: 400 }
      );
    }

    if (!body.context.selectedCode || !body.context.fullCode) {
      return NextResponse.json(
        { error: 'Missing required context fields: selectedCode and fullCode' },
        { status: 400 }
      );
    }

    const ai = getAI();
    const response = await ai.chat(body);

    return NextResponse.json(response);
  } catch (error) {
    console.error('AI Error:', error);

    // Provide helpful error message
    const errorMessage =
      error instanceof Error ? error.message : 'Failed to get AI response';

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
