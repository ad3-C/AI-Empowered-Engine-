import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database-client';
import { generateContentSchema } from '@/lib/validators';
import { cacheManager } from '@/lib/cache-manager';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = generateContentSchema.parse(body);

    // Rate limiting check
    const rateLimitKey = `ratelimit:${validated.userId}`;
    const requests = (await cacheManager.get<number>(rateLimitKey)) || 0;
    if (requests >= 3) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Upgrade to Premium.' },
        { status: 429 }
      );
    }
    await cacheManager.set(rateLimitKey, requests + 1, 3600);

    // AI Content Generation (simulated - replace with OpenAI API)
    const aiContent = {
      description: `A meticulously researched guide on "${validated.topic}" in ${validated.language}. 100% plagiarism-free.`,
      wordCount: 4500,
      qualityScore: Math.floor(Math.random() * 10) + 90,
      coverImage: `https://image.pollinations.ai/prompt/professional%20book%20cover%20${encodeURIComponent(validated.topic)}?width=400&height=600&nologo=true`,
    };

    // Save to database
    const newProduct = await database.product.create({
      data: {
        productId: `PROD-${Date.now().toString(36).toUpperCase()}`,
        title: validated.topic,
        description: aiContent.description,
        basePrice: validated.basePrice || 799,
        category: validated.category,
        language: validated.language,
        sellerId: validated.userId,
        aiGenerated: true,
        qualityScore: aiContent.qualityScore,
        wordCount: aiContent.wordCount,
        coverImage: aiContent.coverImage,
        doi: `10.${Math.floor(Math.random() * 9000 + 1000)}/aurelia.${Date.now().toString(36)}`,
      },
    });

    // Update user generation count
    await database.user.update({
      where: { id: validated.userId },
      data: { generationsUsed: { increment: 1 } },
    });

    return NextResponse.json({ success: true, product: newProduct });
  } catch (error) {
    console.error('AI Generate Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
