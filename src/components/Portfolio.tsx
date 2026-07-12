import { useState, useEffect } from 'react';
import { ChevronDown, RefreshCw } from 'lucide-react';
import { getVideos, Video } from '../services/videoService';

const Portfolio = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const data = await getVideos();
        setVideos(data);
      } catch (err: any) {
        console.error('Failed to load portfolio videos:', err);
        setError('Could not load portfolio videos. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

  const displayedVideos = showAll ? videos : videos.slice(0, 3);

  return (
    <section id="portfolio" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4 animate-fade-in">
            Portfolio
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            A collection of my recent video editing projects across various genres and styles.
          </p>
        </div>

        {loading ? (
          /* Pulse Skeleton Loader for vertical shorts aspect ratio */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[1, 2, 3].map((val) => (
              <div
                key={val}
                className="w-full bg-gray-200 border border-gray-300 rounded-2xl animate-pulse"
                style={{ aspectRatio: '9 / 16' }}
              >
                <div className="w-full h-full flex flex-col justify-end p-6 bg-gradient-to-t from-gray-350 to-transparent rounded-2xl">
                  <div className="h-4 bg-gray-300 rounded w-1/3 mb-3"></div>
                  <div className="h-6 bg-gray-300 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white border border-gray-250 rounded-2xl text-center max-w-lg mx-auto shadow-md">
            <p className="text-red-500 font-semibold mb-2">{error}</p>
            <button
              onClick={() => {
                setLoading(true);
                setError(null);
                getVideos().then(setVideos).catch(err => setError(err.message)).finally(() => setLoading(false));
              }}
              className="inline-flex items-center gap-2 bg-gray-900 text-white px-5 py-2.5 rounded-full hover:bg-gray-800 text-sm transition-colors"
            >
              <RefreshCw size={16} />
              Retry loading
            </button>
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-16 bg-white border border-gray-250 rounded-2xl max-w-lg mx-auto shadow-md">
            <p className="text-gray-500">No videos have been uploaded to the showcase yet.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {displayedVideos.map((video, index) => (
                <div
                  key={video.id}
                  className="w-full bg-black rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:scale-[1.01] transition-all duration-300"
                  style={{ aspectRatio: '9 / 16' }}
                >
                  <iframe
                    src={`https://www.youtube.com/embed/${video.youtube_id}`}
                    title={`Video ${index + 1}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-none"
                  ></iframe>
                </div>
              ))}
            </div>

            {!showAll && videos.length > 3 && (
              <div className="text-center mt-12">
                <button
                  onClick={() => setShowAll(true)}
                  className="inline-flex items-center gap-2 bg-gray-900 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-800 transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  Show More
                  <ChevronDown size={24} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default Portfolio;
