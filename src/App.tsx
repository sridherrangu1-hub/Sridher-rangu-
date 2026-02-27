import React, { useState, useEffect } from 'react';
import { Search, Globe, Star, Play, X, ChevronRight, TrendingUp, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Movie, getTrendingMovies, searchMovies } from './services/movieService';
import { cn } from './lib/utils';

const LANGUAGES = [
  { code: 'English', name: 'English' },
  { code: 'Spanish', name: 'Español' },
  { code: 'French', name: 'Français' },
  { code: 'German', name: 'Deutsch' },
  { code: 'Hindi', name: 'हिन्दी' },
  { code: 'Japanese', name: '日本語' },
  { code: 'Korean', name: '한국어' },
  { code: 'Chinese', name: '中文' },
];

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    fetchTrending();
  }, [selectedLanguage]);

  const fetchTrending = async () => {
    setLoading(true);
    const data = await getTrendingMovies(selectedLanguage);
    setMovies(data);
    setLoading(false);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      fetchTrending();
      setIsSearching(false);
      return;
    }
    setLoading(true);
    setIsSearching(true);
    const data = await searchMovies(searchQuery, selectedLanguage);
    setMovies(data);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 px-6 py-4 flex items-center justify-between bg-gradient-to-b from-brand-dark to-transparent">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-brand-gold rounded-full flex items-center justify-center shadow-lg shadow-brand-gold/20">
            <Play className="text-brand-dark fill-brand-dark w-5 h-5 ml-1" />
          </div>
          <h1 className="text-2xl font-serif italic font-bold tracking-tight">CineGlobe</h1>
        </div>

        <form onSubmit={handleSearch} className="hidden md:flex items-center bg-white/10 border border-white/20 rounded-full px-4 py-2 w-1/3 focus-within:border-brand-gold/50 transition-colors">
          <Search className="w-4 h-4 text-white/50 mr-2" />
          <input
            type="text"
            placeholder="Search global cinema..."
            className="bg-transparent border-none outline-none text-sm w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3 py-1.5">
            <Globe className="w-4 h-4 text-brand-gold" />
            <select
              className="bg-transparent text-xs font-medium outline-none cursor-pointer"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-brand-dark">
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      {!isSearching && movies.length > 0 && (
        <section className="relative h-[80vh] w-full overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={movies[0].posterUrl + "?blur=2"}
              alt="Hero Background"
              className="w-full h-full object-cover opacity-40 scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/50 to-transparent" />
          </div>

          <div className="relative h-full container mx-auto px-6 flex flex-col justify-end pb-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-2xl"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-brand-gold text-brand-dark text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Featured</span>
                <div className="flex items-center gap-1 text-brand-gold">
                  <Star className="w-4 h-4 fill-brand-gold" />
                  <span className="text-sm font-bold">{movies[0].rating}</span>
                </div>
              </div>
              <h2 className="text-6xl md:text-8xl font-serif italic mb-6 leading-tight">{movies[0].title}</h2>
              <p className="text-lg text-white/70 mb-8 line-clamp-3 font-light leading-relaxed">
                {movies[0].synopsis}
              </p>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setSelectedMovie(movies[0])}
                  className="bg-white text-brand-dark px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-brand-gold transition-colors"
                >
                  <Play className="w-4 h-4 fill-brand-dark" /> Watch Trailer
                </button>
                <button 
                  onClick={() => setSelectedMovie(movies[0])}
                  className="bg-white/10 backdrop-blur-md border border-white/20 px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-white/20 transition-colors"
                >
                  <Info className="w-4 h-4" /> More Info
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <main className={cn("container mx-auto px-6 flex-grow", isSearching ? "pt-32" : "-mt-12 relative z-10")}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-brand-gold" />
            <h3 className="text-xl font-serif italic">{isSearching ? `Results for "${searchQuery}"` : 'Trending Now'}</h3>
          </div>
          {!isSearching && (
            <button className="text-sm text-white/50 hover:text-brand-gold flex items-center gap-1 transition-colors">
              View All <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-white/5 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 pb-20">
            {movies.map((movie, idx) => (
              <motion.div
                key={movie.id + idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -10 }}
                className="group cursor-pointer"
                onClick={() => setSelectedMovie(movie)}
              >
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-3 shadow-2xl">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <div className="flex items-center gap-1 text-brand-gold mb-1">
                      <Star className="w-3 h-3 fill-brand-gold" />
                      <span className="text-xs font-bold">{movie.rating}</span>
                    </div>
                    <p className="text-[10px] text-white/70 uppercase tracking-widest">{movie.genre.join(', ')}</p>
                  </div>
                </div>
                <h4 className="font-medium text-sm line-clamp-1 group-hover:text-brand-gold transition-colors">{movie.title}</h4>
                <p className="text-xs text-white/40">{movie.year}</p>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-gold rounded-full flex items-center justify-center">
              <Play className="text-brand-dark fill-brand-dark w-4 h-4 ml-0.5" />
            </div>
            <span className="text-xl font-serif italic font-bold">CineGlobe</span>
          </div>
          <p className="text-sm text-white/30">© 2026 CineGlobe. All world languages cinema hub.</p>
          <div className="flex gap-6 text-sm text-white/50">
            <a href="#" className="hover:text-brand-gold">Privacy</a>
            <a href="#" className="hover:text-brand-gold">Terms</a>
            <a href="#" className="hover:text-brand-gold">Contact</a>
          </div>
        </div>
      </footer>

      {/* Movie Detail Modal */}
      <AnimatePresence>
        {selectedMovie && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-12 bg-brand-dark/95 backdrop-blur-xl"
          >
            <button
              onClick={() => setSelectedMovie(null)}
              className="absolute top-8 right-8 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors z-10"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="w-full max-w-6xl h-full flex flex-col md:flex-row gap-12 overflow-y-auto md:overflow-hidden">
              <div className="w-full md:w-1/3 shrink-0">
                <motion.div
                  initial={{ x: -50, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl shadow-brand-gold/10"
                >
                  <img
                    src={selectedMovie.posterUrl}
                    alt={selectedMovie.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
              </div>

              <div className="flex-grow flex flex-col justify-center">
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="flex items-center gap-3 mb-6">
                    <span className="bg-brand-gold/20 text-brand-gold border border-brand-gold/30 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      {selectedMovie.year}
                    </span>
                    <div className="flex items-center gap-1 text-brand-gold">
                      <Star className="w-5 h-5 fill-brand-gold" />
                      <span className="text-lg font-bold">{selectedMovie.rating}</span>
                    </div>
                    <span className="text-white/40">•</span>
                    <span className="text-white/60 text-sm">{selectedMovie.language}</span>
                  </div>

                  <h2 className="text-5xl md:text-7xl font-serif italic mb-8 leading-tight">{selectedMovie.title}</h2>
                  
                  <div className="flex flex-wrap gap-2 mb-8">
                    {selectedMovie.genre.map((g) => (
                      <span key={g} className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium">
                        {g}
                      </span>
                    ))}
                  </div>

                  <p className="text-xl text-white/70 font-light leading-relaxed mb-12 max-w-3xl">
                    {selectedMovie.synopsis}
                  </p>

                  <div className="grid grid-cols-2 gap-12 mb-12">
                    <div>
                      <h5 className="text-[10px] uppercase tracking-widest text-white/40 mb-3 font-bold">Director</h5>
                      <p className="text-lg font-serif italic">{selectedMovie.director}</p>
                    </div>
                    <div>
                      <h5 className="text-[10px] uppercase tracking-widest text-white/40 mb-3 font-bold">Cast</h5>
                      <p className="text-sm text-white/70 leading-relaxed">{selectedMovie.cast.join(', ')}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <button className="bg-brand-gold text-brand-dark px-10 py-4 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform">
                      <Play className="w-5 h-5 fill-brand-dark" /> Watch Now
                    </button>
                    <button className="w-14 h-14 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
                      <TrendingUp className="w-6 h-6" />
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
