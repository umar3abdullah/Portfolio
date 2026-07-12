import { supabase } from './supabaseClient';

export interface Video {
  id: string;
  youtube_id: string;
  position: number;
  created_at?: string;
}

const DEFAULT_VIDEO_IDS = [
  '6HPDQ1fyaII',
  'GHuvYI_Zq4Y',
  'dwlD9_g7rxE',
  'OvQsrzCooKE',
  '0T4PEiqpGIw',
  'IGuUOfxInhA',
  'k0sYj8fU6nw',
  'usNsk7DTvSc',
  'IL9pCxk9VnE',
];

// Helper to extract the 11-character YouTube video ID
export const extractYoutubeId = (url: string): string | null => {
  if (!url) return null;
  const clean = url.trim();

  // 1. If it's already an 11-char ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) {
    return clean;
  }

  // 2. Standard regex parsing for common YouTube formats
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|shorts\/)([^#\&\?]*).*/;
  const match = clean.match(regExp);

  if (match && match[2] && match[2].length === 11) {
    return match[2];
  }

  // 3. Fallback URL parsing for query parameters
  try {
    const urlObj = new URL(clean);
    if (urlObj.hostname.includes('youtube.com')) {
      const v = urlObj.searchParams.get('v');
      if (v && v.length === 11) return v;
    }
  } catch (e) {
    // Ignore URL parse exceptions
  }

  return null;
};

// Seed function for localStorage
const seedLocalStorage = (): Video[] => {
  const seeded = DEFAULT_VIDEO_IDS.map((id, index) => ({
    id: `local-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 9)}`,
    youtube_id: id,
    position: index,
    created_at: new Date().toISOString(),
  }));
  localStorage.setItem('portfolio_videos', JSON.stringify(seeded));
  return seeded;
};

// Get all videos
export const getVideos = async (): Promise<Video[]> => {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('position', { ascending: true });

      if (error) throw error;

      if (!data || data.length === 0) {
        // Seed Supabase if empty
        const seededPayload = DEFAULT_VIDEO_IDS.map((id, index) => ({
          youtube_id: id,
          position: index,
        }));
        const { data: insertedData, error: insertError } = await supabase
          .from('videos')
          .insert(seededPayload)
          .select();

        if (insertError) throw insertError;
        return (insertedData || []) as Video[];
      }

      return data as Video[];
    } catch (err) {
      console.error('Failed to load videos from Supabase, falling back to localStorage:', err);
      // Fallback to localStorage if database query fails (e.g., table not created yet)
    }
  }

  // Local Storage Fallback
  const stored = localStorage.getItem('portfolio_videos');
  if (!stored) {
    return seedLocalStorage();
  }
  try {
    const parsed = JSON.parse(stored) as Video[];
    if (parsed.length === 0) {
      return seedLocalStorage();
    }
    return parsed.sort((a, b) => a.position - b.position);
  } catch (e) {
    return seedLocalStorage();
  }
};

// Add a video
export const addVideo = async (youtubeId: string): Promise<Video> => {
  const videos = await getVideos();
  const nextPosition = videos.length > 0 ? Math.max(...videos.map((v) => v.position)) + 1 : 0;

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('videos')
        .insert({
          youtube_id: youtubeId,
          position: nextPosition,
        })
        .select()
        .single();

      if (error) throw error;
      return data as Video;
    } catch (err) {
      console.error('Failed to add video in Supabase, writing locally:', err);
    }
  }

  // Local Storage Fallback
  const newVideo: Video = {
    id: `local-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    youtube_id: youtubeId,
    position: nextPosition,
    created_at: new Date().toISOString(),
  };

  const updatedVideos = [...videos, newVideo];
  localStorage.setItem('portfolio_videos', JSON.stringify(updatedVideos));
  return newVideo;
};

// Delete a video
export const deleteVideo = async (id: string): Promise<void> => {
  if (supabase && !id.startsWith('local-')) {
    try {
      const { error } = await supabase.from('videos').delete().eq('id', id);
      if (error) throw error;
      return;
    } catch (err) {
      console.error('Failed to delete video in Supabase, performing locally:', err);
    }
  }

  // Local Storage Fallback
  const stored = localStorage.getItem('portfolio_videos');
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as Video[];
      const filtered = parsed.filter((v) => v.id !== id);
      localStorage.setItem('portfolio_videos', JSON.stringify(filtered));
    } catch (e) {
      console.error('Failed to delete video from localStorage:', e);
    }
  }
};

// Save a reordered list of videos
export const saveVideoOrder = async (orderedVideos: Video[]): Promise<Video[]> => {
  const normalizedVideos = orderedVideos.map((v, index) => ({
    ...v,
    position: index,
  }));

  if (supabase) {
    try {
      // Create updates payload
      const updates = normalizedVideos.map((v) => {
        const payload: any = {
          youtube_id: v.youtube_id,
          position: v.position,
        };
        // Only include id if it's a valid database id (not a local- seeded one)
        if (!v.id.startsWith('local-')) {
          payload.id = v.id;
        }
        return payload;
      });

      // To make it easy and ensure position aligns, we perform an upsert.
      // But wait! If we delete items, upsert won't delete them. But delete is handled separately in deleteVideo.
      // So this only needs to update positions of existing videos.
      const { data, error } = await supabase.from('videos').upsert(updates).select();

      if (error) throw error;
      return (data || []) as Video[];
    } catch (err) {
      console.error('Failed to update video order in Supabase, updating locally:', err);
    }
  }

  // Local Storage Fallback
  localStorage.setItem('portfolio_videos', JSON.stringify(normalizedVideos));
  return normalizedVideos;
};
