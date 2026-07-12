import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  ExternalLink,
  LogOut,
  Database,
  RefreshCw,
  Check,
  AlertCircle,
  Eye,
  X,
  Lock,
} from 'lucide-react';
import {
  Video,
  getVideos,
  addVideo,
  deleteVideo,
  saveVideoOrder,
  extractYoutubeId,
} from '../services/videoService';
import { supabase, hasSupabaseConfig } from '../services/supabaseClient';

interface AdminPanelProps {
  onLogout: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onLogout }) => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [previewVideoId, setPreviewVideoId] = useState<string | null>(null);

  const isSupabase = hasSupabaseConfig();

  // Load videos on mount
  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getVideos();
      setVideos(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch videos.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const videoId = extractYoutubeId(newVideoUrl);
    if (!videoId) {
      setError('Invalid YouTube link. Please paste a valid standard, embed, or shorts link.');
      return;
    }

    // Check if video is already in the list
    if (videos.some((v) => v.youtube_id === videoId)) {
      setError('This video is already in your portfolio list.');
      return;
    }

    setActionLoading(true);
    try {
      const added = await addVideo(videoId);
      setVideos((prev) => [...prev, added]);
      setNewVideoUrl('');
      setSuccess('Video added successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to add video.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!confirm('Are you sure you want to delete this video from your portfolio?')) {
      return;
    }

    setError(null);
    setSuccess(null);
    setActionLoading(true);

    try {
      await deleteVideo(id);
      setVideos((prev) => prev.filter((v) => v.id !== id));
      setSuccess('Video deleted successfully.');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete video.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= videos.length) return;

    setError(null);
    setActionLoading(true);

    const reordered = [...videos];
    const temp = reordered[index];
    reordered[index] = reordered[targetIndex];
    reordered[targetIndex] = temp;

    // Optimistically update UI
    setVideos(reordered);

    try {
      await saveVideoOrder(reordered);
    } catch (err: any) {
      setError('Failed to save reordered list. Refreshing items.');
      fetchVideos();
    } finally {
      setActionLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (isSupabase && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('portfolio_admin_auth');
    onLogout();
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col font-sans">
      {/* Top Admin Navigation Header */}
      <header className="bg-gray-900 border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-bold text-lg tracking-wider text-white">Umar's Portfolio</span>
            <span className="bg-gray-800 text-gray-300 text-xs px-2.5 py-1 rounded-full font-mono border border-gray-700">
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => (window.location.hash = '')}
              className="text-sm font-medium text-gray-400 hover:text-white transition-colors py-2 px-3 rounded-lg hover:bg-gray-800"
            >
              View Site
            </button>
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 bg-red-950/60 border border-red-800 text-red-200 hover:bg-red-900 hover:text-white font-semibold text-sm px-4 py-2 rounded-lg active:scale-95 transition-all duration-200"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Panel Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Global Notifications */}
        {error && (
          <div className="flex items-start gap-3 bg-red-950/40 border border-red-950 text-red-400 p-4 rounded-xl text-sm mb-6 animate-pulse">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 bg-emerald-950/40 border border-emerald-950 text-emerald-400 p-4 rounded-xl text-sm mb-6">
            <Check size={18} className="shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Dashboard Form & List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Form */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl sticky top-24">
              <h3 className="text-xl font-bold text-white mb-4">Add Video</h3>
              <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                Paste any standard YouTube link, short link, or vertical embed URL. We will parse it to extract the video.
              </p>

              <form onSubmit={handleAddVideo} className="space-y-4">
                <div>
                  <label htmlFor="url" className="block text-sm font-medium text-gray-300 mb-1.5">
                    YouTube URL or ID
                  </label>
                  <input
                    id="url"
                    type="text"
                    required
                    value={newVideoUrl}
                    onChange={(e) => setNewVideoUrl(e.target.value)}
                    placeholder="https://youtube.com/shorts/... or ID"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-700 focus:border-transparent transition-all duration-200"
                  />
                </div>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full bg-white text-gray-950 font-bold py-3.5 rounded-xl hover:bg-gray-100 active:scale-[0.98] transition-all duration-200 flex justify-center items-center gap-2 disabled:opacity-50"
                >
                  {actionLoading ? (
                    <div className="w-5 h-5 border-2 border-gray-950 border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Plus size={18} />
                      Add Video
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Video List Grid */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                Portfolio Showcase ({videos.length} Videos)
              </h3>
              {actionLoading && (
                <div className="flex items-center gap-2 text-xs text-gray-400 font-mono">
                  <RefreshCw className="animate-spin" size={14} />
                  Saving modifications...
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-gray-900 border border-gray-800 rounded-2xl">
                <RefreshCw className="animate-spin text-gray-400 mb-3" size={32} />
                <span className="text-sm text-gray-400">Loading videos...</span>
              </div>
            ) : videos.length === 0 ? (
              <div className="text-center py-20 bg-gray-900 border border-gray-800 rounded-2xl">
                <p className="text-gray-400 text-lg">No videos configured.</p>
                <p className="text-gray-600 text-sm mt-1">
                  Add some videos using the left column to populate your portfolio.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {videos.map((video, index) => (
                  <div
                    key={video.id}
                    className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden flex flex-col group shadow-lg"
                  >
                    {/* Thumbnail Display / Play button overlay */}
                    <div className="relative aspect-[9/16] bg-gray-950 overflow-hidden shrink-0">
                      <img
                        src={`https://img.youtube.com/vi/${video.youtube_id}/hqdefault.jpg`}
                        alt={`Thumbnail for ${video.youtube_id}`}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        onError={(e) => {
                          // Fallback if hqdefault is not found
                          (e.target as HTMLImageElement).src = `https://img.youtube.com/vi/${video.youtube_id}/0.jpg`;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent opacity-60"></div>

                      {/* Floating actions (top right) */}
                      <div className="absolute top-3 right-3 flex flex-col gap-1.5">
                        <button
                          onClick={() => setPreviewVideoId(video.youtube_id)}
                          className="bg-gray-900/80 backdrop-blur-md text-white hover:bg-white hover:text-gray-950 p-2 rounded-full shadow-lg transition-all duration-200"
                          title="Preview video"
                        >
                          <Eye size={16} />
                        </button>
                      </div>

                      {/* Thumbnail Footer Info */}
                      <div className="absolute bottom-4 left-4 right-4">
                        <p className="text-xs text-gray-400 font-mono bg-gray-950/80 px-2 py-1 rounded inline-block">
                          ID: {video.youtube_id}
                        </p>
                      </div>
                    </div>

                    {/* Action Panel for Cards */}
                    <div className="p-4 border-t border-gray-800/80 bg-gray-900/60 flex items-center justify-between mt-auto">
                      {/* Rearrange buttons */}
                      <div className="flex items-center gap-1 bg-gray-950 border border-gray-800 p-1 rounded-xl">
                        <button
                          type="button"
                          onClick={() => handleMove(index, 'up')}
                          disabled={index === 0 || actionLoading}
                          className="p-2 text-gray-400 hover:text-white disabled:text-gray-700 disabled:hover:text-gray-700 hover:bg-gray-850 rounded-lg transition-colors"
                          title="Move Up"
                        >
                          <ArrowUp size={16} />
                        </button>
                        <span className="text-xs font-bold text-gray-500 w-5 text-center font-mono">
                          {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMove(index, 'down')}
                          disabled={index === videos.length - 1 || actionLoading}
                          className="p-2 text-gray-400 hover:text-white disabled:text-gray-700 disabled:hover:text-gray-700 hover:bg-gray-850 rounded-lg transition-colors"
                          title="Move Down"
                        >
                          <ArrowDown size={16} />
                        </button>
                      </div>

                      {/* Delete / Open External YouTube button */}
                      <div className="flex items-center gap-2">
                        <a
                          href={`https://youtube.com/watch?v=${video.youtube_id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 bg-gray-800 text-gray-400 hover:bg-gray-750 hover:text-white rounded-xl transition-colors border border-gray-700"
                          title="Open on YouTube"
                        >
                          <ExternalLink size={16} />
                        </a>
                        <button
                          onClick={() => handleDeleteVideo(video.id)}
                          disabled={actionLoading}
                          className="p-2.5 bg-red-950/40 text-red-400 border border-red-900/40 hover:bg-red-900 hover:text-white rounded-xl active:scale-95 transition-all duration-200"
                          title="Delete Video"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Video Preview Modal */}
      {previewVideoId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/90 backdrop-blur-md p-4 animate-fade-in">
          <div className="relative bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden w-full max-w-sm max-h-[85vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-800 shrink-0">
              <span className="font-bold text-sm text-gray-300">Live Preview</span>
              <button
                onClick={() => setPreviewVideoId(null)}
                className="text-gray-400 hover:text-white transition-colors p-1 rounded-full hover:bg-gray-800"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 aspect-[9/16] bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${previewVideoId}?autoplay=1`}
                title="Preview Video Player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full"
              ></iframe>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
