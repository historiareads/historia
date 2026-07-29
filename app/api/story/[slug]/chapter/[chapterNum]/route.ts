import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string; chapterNum: string }> }
) {
  const { slug, chapterNum } = await params;
  const chapterNumber = parseInt(chapterNum, 10);

  if (isNaN(chapterNumber)) {
    return NextResponse.json({ error: 'Invalid chapter number' }, { status: 400 });
  }

  // Fetch story
  const { data: story, error: storyError } = await supabaseAdmin
    .from('stories')
    .select('id')
    .eq('slug', slug)
    .single();

  if (storyError || !story) {
    return NextResponse.json({ error: 'Story not found' }, { status: 404 });
  }

  // Fetch chapter
  const { data: chapter, error: chapterError } = await supabaseAdmin
    .from('chapters')
    .select('id, title, is_free, chapter_number')
    .eq('story_id', story.id)
    .eq('chapter_number', chapterNumber)
    .single();

  if (chapterError || !chapter) {
    return NextResponse.json({ error: 'Chapter not found' }, { status: 404 });
  }

  if (!chapter.is_free) {
    // v2: add auth + purchase check here
    return NextResponse.json({ error: 'Not available' }, { status: 403 });
  }

  // Fetch sections with nested choices → options → consequence_frames
  const { data: sections, error: sectionsError } = await supabaseAdmin
    .from('sections')
    .select(`
      id,
      section_key,
      sort_order,
      type,
      speaker,
      text,
      image_url,
      choices (
        id,
        prompt,
        options (
          id,
          sort_order,
          label,
          sub_label,
          is_correct,
          consequence_frames (
            frame_number,
            text,
            image_url
          )
        )
      )
    `)
    .eq('chapter_id', chapter.id)
    .order('sort_order', { ascending: true });

  if (sectionsError) {
    return NextResponse.json({ error: 'Failed to fetch sections' }, { status: 500 });
  }

  return NextResponse.json({
    chapter: {
      id: chapter.id,
      number: chapter.chapter_number,
      title: chapter.title,
    },
    sections,
  });
}