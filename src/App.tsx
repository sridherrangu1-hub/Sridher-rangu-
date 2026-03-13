import React, { useState, useEffect } from 'react';
import { Search, Globe, Star, Play, X, ChevronRight, TrendingUp, Info, Clock, User, Users, Calendar, Share2, Check, ExternalLink, Upload, Plus, Eye, Heart, LogOut, Settings, Twitter, Trash2, Cpu, Languages, Subtitles, Image, Zap, Brain, ShieldCheck, Sparkles, MessageSquare, Video, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Movie, User as UserType, getTrendingMovies, searchMovies, SPOTLIGHT_MOVIE, getCommunityVideos, uploadVideo, registerUser, updateUserProfile, recordView, getComments, postComment } from './services/movieService';
import { cn } from './lib/utils';

const LANGUAGES = [
  { code: 'Telugu', name: 'తెలుగు' },
  { code: 'Hindi', name: 'హిन्दी' },
  { code: 'Tamil', name: 'தமிழ்' },
  { code: 'Kannada', name: 'ಕನ್ನಡ' },
  { code: 'Bengali', name: 'বাংলা' },
  { code: 'Gujarati', name: 'ગુજરાતી' },
  { code: 'Punjabi', name: 'ਪੰਜਾਬੀ' },
  { code: 'Urdu', name: 'اردو' },
  { code: 'Odia', name: 'ଓଡ଼ିଆ' },
  { code: 'Assamese', name: 'অসমీయా' },
  { code: 'Sanskrit', name: 'संस्कृतम्' },
  { code: 'English', name: 'English' },
  { code: 'Spanish', name: 'Español' },
  { code: 'Chinese', name: '中文' },
  { code: 'Arabic', name: 'العربية' },
  { code: 'French', name: 'Français' },
  { code: 'German', name: 'Deutsch' },
  { code: 'Portuguese', name: 'Português' },
  { code: 'Russian', name: 'Русский' },
  { code: 'Japanese', name: '日本語' },
  { code: 'Korean', name: '한국어' },
  { code: 'Turkish', name: 'Türkçe' },
  { code: 'Italian', name: 'Italiano' },
  { code: 'Community', name: 'Community' },
];
const CREW_DEPARTMENTS = ["Director", "Writer", "Producer", "Actor", "Actress", "Cinematographer", "Editor", "Music Director", "Art Director", "Costume Designer", "Choreographer", "VFX Artist", "Sound Designer", "Makeup Artist", "Production Designer"];
const CATEGORIES = ["Movies", "Short Films", "Music Videos", "Trailers", "Dance Videos", "Acting Videos", "Documentary"];
const GENRES = ["All", "Action", "Comedy", "Drama", "Romance", "Thriller", "Horror", "Sci-Fi", "Documentary", "Animation", "Short Film", "Social Message"];

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [communityMovies, setCommunityMovies] = useState<Movie[]>([
    {
      id: 'srwcp-1',
      title: 'Dot... Dot... Dot... ? (శ్రీ..?)',
      director: 'Sridher Rangu',
      synopsis: 'A Telugu short film about friendship and hidden feelings, shot in Hyderabad. A sweet memory of friendship turned into a beautiful script.',
      trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Placeholder, but will be shown as his work
      posterUrl: 'https://picsum.photos/seed/dotdotdot/800/1200',
      genre: ['Short Film', 'Romance', 'Drama'],
      year: '2015',
      rating: '8.5',
      language: 'Telugu',
      cast: ['Sridher Rangu', 'Sri Chandana'],
      runtime: 'Short Film',
      isCommunity: true,
      views: 45000,
      creatorId: 'user-sridher-rangu',
    },
    {
      id: 'srwcp-2',
      title: 'Save Life (మీ రక్తదానంతో జీవితాన్ని కాపాడుకోండి)',
      director: 'Sridher Rangu',
      synopsis: 'A powerful short film about the importance of blood donation and how one simple act can save a life. Shot in just half a day at Erragadda Government Hospital.',
      trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
      posterUrl: 'https://picsum.photos/seed/savelife/800/1200',
      genre: ['Short Film', 'Social Message', 'Drama'],
      year: '2016',
      rating: '9.0',
      language: 'Telugu',
      cast: ['Community Members'],
      runtime: 'Short Film',
      isCommunity: true,
      views: 82000,
      creatorId: 'user-sridher-rangu',
    }
  ]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showBioModal, setShowBioModal] = useState(false);
  const [showAILab, setShowAILab] = useState(false);
  const [aiSearchQuery, setAiSearchQuery] = useState('');
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserType | null>(null);
  const [authForm, setAuthForm] = useState({ name: '', email: '' });
  const [profileForm, setProfileForm] = useState({ 
    name: '', 
    email: '', 
    avatarUrl: '',
    country: '',
    profession: 'Viewer',
    bio: ''
  });
  const [uploadForm, setUploadForm] = useState({
    title: '',
    director: '',
    synopsis: '',
    trailerUrl: '',
    posterUrl: '',
    genre: '',
    type: 'Short Film',
    category: 'Movies',
    crew: [] as { role: string, name: string }[]
  });
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [sortBy, setSortBy] = useState<'title' | 'year' | 'rating'>('title');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [selectedGenre, setSelectedGenre] = useState('All');

  useEffect(() => {
    const saved = localStorage.getItem('cineglobe_community');
    if (saved) {
      setCommunityMovies(JSON.parse(saved));
    }
    const savedUser = localStorage.getItem('cineglobe_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    } else {
      // Default to Sridher Rangu for this demo
      const defaultUser: UserType = {
        id: 'user-sridher-rangu',
        name: 'Sridher Rangu',
        email: 'sridherrangu1@gmail.com',
        avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1000&auto=format&fit=crop',
        subscribers: 12500,
        joinedDate: '11/2023',
      };
      setCurrentUser(defaultUser);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cineglobe_community', JSON.stringify(communityMovies));
    if (selectedLanguage === 'Community') {
      setMovies(communityMovies);
    }
  }, [communityMovies, selectedLanguage]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cineglobe_user', JSON.stringify(currentUser));
      setProfileForm({
        name: currentUser.name,
        email: currentUser.email,
        avatarUrl: currentUser.avatarUrl,
        country: currentUser.country || '',
        profession: currentUser.profession || 'Viewer',
        bio: currentUser.bio || ''
      });
    } else {
      localStorage.removeItem('cineglobe_user');
    }
  }, [currentUser]);

  useEffect(() => {
    if (!selectedMovie) {
      setShowTrailer(false);
    }
  }, [selectedMovie]);

  useEffect(() => {
    fetchTrending();
  }, [selectedLanguage]);

  const fetchTrending = async () => {
    if (selectedLanguage === 'Community') {
      setMovies(communityMovies);
      setLoading(false);
      return;
    }
    setLoading(true);
    const data = await getTrendingMovies(selectedLanguage);
    setMovies(data);
    setLoading(false);
  };

  const handleAiSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiSearchQuery.trim()) return;
    setLoading(true);
    setIsAiSearching(true);
    const results = await searchMovies(`AI Smart Search: ${aiSearchQuery} (find by dialogue, scene, or mood)`, selectedLanguage);
    setMovies(results);
    setIsAiSearching(false);
    setLoading(false);
    setShowAILab(false);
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
    
    if (selectedLanguage === 'Community') {
      const filtered = communityMovies.filter(m => 
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        m.director.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setMovies(filtered);
      setLoading(false);
      return;
    }

    const data = await searchMovies(searchQuery, selectedLanguage);
    setMovies(data);
    setLoading(false);
  };

  const filteredAndSortedMovies = movies
    .filter(movie => selectedGenre === 'All' || movie.genre.some(g => g.toLowerCase().includes(selectedGenre.toLowerCase())))
    .sort((a, b) => {
      let valA: any = a[sortBy as keyof Movie];
      let valB: any = b[sortBy as keyof Movie];
      
      if (sortBy === 'rating' || sortBy === 'year') {
        valA = parseFloat(valA);
        valB = parseFloat(valB);
      } else if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }
      
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    const movieId = `community-${Date.now()}`;
    
    formData.append('id', movieId);
    formData.append('title', uploadForm.title);
    formData.append('director', uploadForm.director);
    formData.append('synopsis', uploadForm.synopsis);
    formData.append('trailerUrl', uploadForm.trailerUrl);
    formData.append('posterUrl', uploadForm.posterUrl || `https://picsum.photos/seed/${uploadForm.title}/800/1200`);
    formData.append('genre', [uploadForm.type, ...uploadForm.genre.split(',').map(g => g.trim())].join(','));
    formData.append('year', new Date().getFullYear().toString());
    formData.append('language', 'Community');
    formData.append('runtime', uploadForm.type);
    formData.append('creatorId', currentUser.id);
    formData.append('category', uploadForm.category);
    formData.append('type', uploadForm.type);
    
    if (videoFile) {
      formData.append('video', videoFile);
    }
    if (posterFile) {
      formData.append('poster', posterFile);
    }

    try {
      const result = await uploadVideo(formData);
      if (result.success) {
        const newMovie: Movie = {
          id: movieId,
          title: uploadForm.title,
          director: uploadForm.director,
          synopsis: uploadForm.synopsis,
          trailerUrl: uploadForm.trailerUrl,
          posterUrl: uploadForm.posterUrl || `https://picsum.photos/seed/${uploadForm.title}/800/1200`,
          genre: [uploadForm.type, ...uploadForm.genre.split(',').map(g => g.trim())],
          year: new Date().getFullYear().toString(),
          rating: 'New',
          language: 'Community',
          cast: ['Community Member'],
          runtime: uploadForm.type,
          isCommunity: true,
          views: 0,
          creatorId: currentUser.id,
        };

        setCommunityMovies([newMovie, ...communityMovies]);
        setShowUploadModal(false);
        setUploadForm({
          title: '',
          director: '',
          synopsis: '',
          trailerUrl: '',
          posterUrl: '',
          genre: '',
          type: 'Short Film',
          category: 'Movies',
          crew: []
        });
        setVideoFile(null);
        setPosterFile(null);
      }
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        name: profileForm.name,
        email: profileForm.email,
        avatarUrl: profileForm.avatarUrl || currentUser.avatarUrl,
      });
      setShowProfileModal(false);
    }
  };

  const handleMovieSelect = (movie: Movie) => {
    setSelectedMovie(movie);
    if (movie.isCommunity) {
      const updated = communityMovies.map(m => 
        m.id === movie.id ? { ...m, views: (m.views || 0) + 1 } : m
      );
      setCommunityMovies(updated);
    }
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: UserType = {
      id: `user-${Date.now()}`,
      name: authForm.name,
      email: authForm.email,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${authForm.name}`,
      subscribers: Math.floor(Math.random() * 1000),
      joinedDate: new Date().toLocaleDateString(),
    };
    setCurrentUser(newUser);
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleDeleteMovie = (movieId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCommunityMovies(communityMovies.filter(m => m.id !== movieId));
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setProfileForm(prev => ({ ...prev, avatarUrl: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteAvatar = () => {
    setProfileForm(prev => ({ ...prev, avatarUrl: '' }));
  };

  const handleShare = async (movie: Movie) => {
    const shareData = {
      title: movie.title,
      text: `Check out "${movie.title}" on CineGlobe!`,
      url: window.location.href,
    };

    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      // Fallback: Copy to clipboard
      try {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error("Failed to copy:", err);
      }
    }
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
          <button 
            type="button"
            onClick={() => setShowAILab(true)}
            className="p-1 text-brand-gold hover:scale-110 transition-transform ml-2"
            title="AI Smart Search"
          >
            <Sparkles className="w-4 h-4" />
          </button>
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

          <button 
            onClick={() => currentUser ? handleLogout() : setShowAuthModal(true)}
            className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3 py-1.5 hover:bg-white/10 transition-colors"
          >
            {currentUser ? (
              <>
                <img src={currentUser.avatarUrl} alt="" className="w-5 h-5 rounded-full" />
                <span className="text-xs font-medium hidden sm:inline">{currentUser.name}</span>
                <LogOut className="w-3 h-3 text-white/40" />
              </>
            ) : (
              <>
                <User className="w-4 h-4 text-brand-gold" />
                <span className="text-xs font-medium">Login</span>
              </>
            )}
          </button>

          <button 
            onClick={() => setShowUploadModal(true)}
            className="md:hidden w-8 h-8 flex items-center justify-center bg-brand-gold text-brand-dark rounded-full shadow-lg shadow-brand-gold/20"
            title="Submit Your Film"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button 
            onClick={() => setShowUploadModal(true)}
            className="hidden md:flex items-center gap-2 bg-brand-gold text-brand-dark px-4 py-2 rounded-full text-xs font-bold hover:scale-105 transition-transform shadow-lg shadow-brand-gold/20"
          >
            <Upload className="w-4 h-4" /> Submit Your Film
          </button>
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

              <div className="mt-12 flex items-center gap-4 opacity-80 hover:opacity-100 transition-opacity">
                <a href="#" className="h-10 transition-transform hover:scale-105">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg" alt="Get it on Google Play" className="h-full" />
                </a>
                <a href="#" className="h-10 transition-transform hover:scale-105">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg" alt="Download on the App Store" className="h-full" />
                </a>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Spotlight Section */}
      {!isSearching && (
        <section className="py-20 bg-white/5 border-y border-white/10">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row gap-12 items-center">
              <motion.div 
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                whileHover={{ scale: 1.02, y: -5 }}
                viewport={{ once: true }}
                className="w-full md:w-1/3 shrink-0"
              >
                <div 
                  className="relative aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl shadow-brand-gold/20 cursor-pointer group transition-shadow duration-300 hover:shadow-brand-gold/40"
                  onClick={() => setSelectedMovie(SPOTLIGHT_MOVIE)}
                >
                  <img 
                    src={SPOTLIGHT_MOVIE.posterUrl} 
                    alt={SPOTLIGHT_MOVIE.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-transparent" />
                  <div className="absolute bottom-6 left-6">
                    <div className="flex items-center gap-2 bg-brand-gold text-brand-dark px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                      <Award className="w-3 h-3" /> #2 Indie Film
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex-grow"
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-brand-gold font-mono text-sm tracking-[0.2em] uppercase">Indie Spotlight</span>
                  <div className="h-px w-12 bg-brand-gold/30" />
                </div>
                <h2 className="text-5xl md:text-7xl font-serif italic mb-6">{SPOTLIGHT_MOVIE.title}</h2>
                <p className="text-xl text-white/70 font-light leading-relaxed mb-8 max-w-2xl">
                  {SPOTLIGHT_MOVIE.synopsis}
                </p>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-8 mb-10">
                  <div>
                    <h5 className="text-[10px] uppercase tracking-widest text-white/40 mb-2 font-bold">Director</h5>
                    <p className="text-lg font-serif italic text-brand-gold">{SPOTLIGHT_MOVIE.director}</p>
                  </div>
                  <div>
                    <h5 className="text-[10px] uppercase tracking-widest text-white/40 mb-2 font-bold">Cast</h5>
                    <p className="text-sm text-white/70">{SPOTLIGHT_MOVIE.cast.join(', ')}</p>
                  </div>
                  <div>
                    <h5 className="text-[10px] uppercase tracking-widest text-white/40 mb-2 font-bold">Achievement</h5>
                    <p className="text-sm text-white/70 italic">Filminity Most Viewed Indie Film #2</p>
                  </div>
                </div>

                {SPOTLIGHT_MOVIE.producers && (
                  <div className="mb-10">
                    <h5 className="text-[10px] uppercase tracking-widest text-white/40 mb-2 font-bold">Producers</h5>
                    <p className="text-sm text-white/70">{SPOTLIGHT_MOVIE.producers.join(' & ')}</p>
                  </div>
                )}

                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => handleMovieSelect(SPOTLIGHT_MOVIE)}
                    className="bg-white text-brand-dark px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-brand-gold transition-colors"
                  >
                    <Play className="w-4 h-4 fill-brand-dark" /> View Details
                  </button>
                  <div className="text-xs text-white/40 font-mono">
                    Sridher Rangu World Cinema Productions
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <main className={cn("container mx-auto px-6 flex-grow", isSearching ? "pt-32" : "-mt-12 relative z-10")}>
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-brand-gold" />
            <h3 className="text-xl font-serif italic">{isSearching ? `Results for "${searchQuery}"` : 'Trending Now'}</h3>
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setSelectedLanguage(lang.code)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border",
                  selectedLanguage === lang.code
                    ? "bg-brand-gold text-brand-dark border-brand-gold shadow-lg shadow-brand-gold/20"
                    : "bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:border-white/20"
                )}
              >
                {lang.name}
              </button>
            ))}
          </div>

          {!isSearching && (
            <button className="hidden md:flex text-sm text-white/50 hover:text-brand-gold items-center gap-1 transition-colors">
              View All <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center justify-end mb-6 gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
            <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Genre:</span>
            <select 
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="bg-transparent text-xs text-white/80 outline-none cursor-pointer hover:text-brand-gold transition-colors"
            >
              {GENRES.map(genre => (
                <option key={genre} value={genre} className="bg-brand-dark">{genre}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
            <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Sort By:</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-xs text-white/80 outline-none cursor-pointer hover:text-brand-gold transition-colors"
            >
              <option value="title" className="bg-brand-dark">Title</option>
              <option value="year" className="bg-brand-dark">Year</option>
              <option value="rating" className="bg-brand-dark">Rating</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5">
            <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Order:</span>
            <select 
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="bg-transparent text-xs text-white/80 outline-none cursor-pointer hover:text-brand-gold transition-colors"
            >
              <option value="asc" className="bg-brand-dark">Ascending</option>
              <option value="desc" className="bg-brand-dark">Descending</option>
            </select>
          </div>
        </div>

        {/* Featured Creator: SRWCP Studio */}
        {!isSearching && (
          <div className="mb-20">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Award className="w-5 h-5 text-brand-gold" />
                <h3 className="text-xl font-serif italic">Featured Creator: SRWCP Studio</h3>
              </div>
              <div className="flex gap-4">
                <a href="https://www.youtube.com/@srwcptelugumovies" target="_blank" className="text-[10px] text-brand-gold hover:underline uppercase tracking-widest">Telugu</a>
                <a href="https://www.youtube.com/@srwcpHindimovies" target="_blank" className="text-[10px] text-brand-gold hover:underline uppercase tracking-widest">Hindi</a>
                <a href="https://www.youtube.com/@srwcpEnglishmovies" target="_blank" className="text-[10px] text-brand-gold hover:underline uppercase tracking-widest">English</a>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-brand-gold/20 to-transparent p-8 rounded-3xl border border-brand-gold/10 mb-8">
              <div className="flex flex-col md:flex-row gap-8 items-center">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-brand-gold/30 shadow-2xl">
                  <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1000&auto=format&fit=crop" alt="Sridher Rangu" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-grow text-center md:text-left">
                  <h2 className="text-3xl font-serif italic mb-2">Sridher Rangu</h2>
                  <p className="text-white/60 text-sm max-w-2xl mb-4">
                    Professional Director, Writer, Dancer, and Actor. Founder of SRWCP (Sridher Rangu World Cinema Productions). 
                    Creating impactful short films and music across multiple languages.
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-4">
                    <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                      <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-1">Channels</p>
                      <p className="text-brand-gold font-bold">7+ Global Channels</p>
                    </div>
                    <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                      <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-1">Experience</p>
                      <p className="text-brand-gold font-bold">10+ Years</p>
                    </div>
                    <button 
                      onClick={() => setShowBioModal(true)}
                      className="bg-brand-gold text-brand-dark px-6 py-2 rounded-xl font-bold text-xs hover:scale-105 transition-transform flex items-center gap-2"
                    >
                      <Info className="w-4 h-4" /> Read Full Biography
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Creator Dashboard Section */}
        {currentUser && (
          <div className="mb-20 bg-white/5 border border-white/10 rounded-3xl p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <img src={currentUser.avatarUrl} alt="" className="w-24 h-24 rounded-full border-4 border-brand-gold/20" />
                  <button 
                    onClick={() => setShowProfileModal(true)}
                    className="absolute -bottom-2 -right-2 bg-brand-gold text-brand-dark p-1.5 rounded-full hover:scale-110 transition-transform"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <h2 className="text-3xl font-serif italic mb-1">{currentUser.name}'s Studio</h2>
                  <p className="text-sm text-white/40">Joined on {currentUser.joinedDate}</p>
                </div>
              </div>

              <div className="flex gap-12">
                <div className="text-center">
                  <div className="flex items-center gap-2 text-brand-gold mb-1">
                    <Users className="w-5 h-5" />
                    <span className="text-2xl font-bold">{currentUser.subscribers.toLocaleString()}</span>
                  </div>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Subscribers</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center gap-2 text-brand-gold mb-1">
                    <Eye className="w-5 h-5" />
                    <span className="text-2xl font-bold">
                      {communityMovies
                        .filter(m => m.creatorId === currentUser.id)
                        .reduce((acc, m) => acc + (m.views || 0), 0)
                        .toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Total Views</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-serif italic">My Uploads</h3>
              <button 
                onClick={() => setShowUploadModal(true)}
                className="bg-brand-gold/10 text-brand-gold border border-brand-gold/30 px-4 py-2 rounded-full text-xs font-bold hover:bg-brand-gold/20 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> New Upload
              </button>
            </div>

            {communityMovies.filter(m => m.creatorId === currentUser.id).length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {communityMovies
                  .filter(m => m.creatorId === currentUser.id)
                  .map((movie, idx) => (
                    <motion.div
                      key={movie.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="group cursor-pointer"
                      onClick={() => handleMovieSelect(movie)}
                    >
                      <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-3 border border-white/10 group-hover:border-brand-gold/50 transition-colors">
                        <img src={movie.posterUrl} alt="" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                          <div className="flex items-center gap-1 text-white text-xs font-bold">
                            <Eye className="w-4 h-4" /> {movie.views?.toLocaleString()}
                          </div>
                        </div>
                      </div>
                      <h4 className="font-medium text-sm line-clamp-1 group-hover:text-brand-gold transition-colors">{movie.title}</h4>
                    </motion.div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-2xl">
                <p className="text-white/30 text-sm italic">You haven't uploaded any films yet.</p>
              </div>
            )}
          </div>
        )}

        {/* Community Creations Section */}
        {!isSearching && communityMovies.length > 0 && (
          <div className="mb-20">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-brand-gold" />
                <h3 className="text-xl font-serif italic">Community Creations</h3>
              </div>
              <button 
                onClick={() => setShowUploadModal(true)}
                className="text-xs text-brand-gold hover:underline flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Submit Yours
              </button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {communityMovies.map((movie, idx) => (
                <motion.div
                  key={movie.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ y: -10 }}
                  className="group cursor-pointer"
                  onClick={() => handleMovieSelect(movie)}
                >
                  <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-3 border border-white/10 group-hover:border-brand-gold/50 transition-colors">
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                      {currentUser?.id === movie.creatorId && (
                        <button
                          onClick={(e) => handleDeleteMovie(movie.id, e)}
                          className="bg-red-500 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                      <div className="bg-brand-gold text-brand-dark text-[8px] font-bold px-1.5 py-0.5 rounded uppercase flex items-center">
                        User Film
                      </div>
                    </div>
                    <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[8px] font-bold text-white/80">
                      <Eye className="w-2.5 h-2.5" /> {(movie.views || 0).toLocaleString()}
                    </div>
                  </div>
                  <h4 className="font-medium text-sm line-clamp-1 group-hover:text-brand-gold transition-colors">{movie.title}</h4>
                  <p className="text-[10px] text-white/40 uppercase tracking-wider">
                    {movie.creatorId === currentUser?.id ? 'You' : movie.director}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-white/5 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6 pb-20">
            {filteredAndSortedMovies.map((movie, idx) => (
              <motion.div
                key={movie.id + idx}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ 
                  y: -12, 
                  scale: 1.03,
                  transition: { duration: 0.2, ease: "easeOut" }
                }}
                className="group cursor-pointer"
                onClick={() => handleMovieSelect(movie)}
              >
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-3 shadow-2xl transition-shadow duration-300 group-hover:shadow-brand-gold/20 group-hover:shadow-[0_0_25px_-5px_rgba(212,175,55,0.4)]">
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  {movie.isCommunity && (
                    <div className="absolute top-2 right-2 flex gap-1 z-10">
                      {currentUser?.id === movie.creatorId && (
                        <button
                          onClick={(e) => handleDeleteMovie(movie.id, e)}
                          className="bg-red-500 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                      <div className="bg-brand-gold text-brand-dark text-[8px] font-bold px-1.5 py-0.5 rounded uppercase flex items-center">
                        User Film
                      </div>
                    </div>
                  )}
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

        {/* AI Powered Advanced Features Section */}
        <section className="py-20 px-6 border-t border-white/5 bg-gradient-to-b from-transparent to-brand-gold/5">
          <div className="container mx-auto">
            <div className="flex flex-col items-center text-center mb-16">
              <div className="p-4 rounded-2xl bg-brand-gold/20 mb-6">
                <Cpu className="w-8 h-8 text-brand-gold" />
              </div>
              <h2 className="text-4xl md:text-5xl font-serif italic mb-4">AI Powered Advanced Features</h2>
              <p className="text-white/60 max-w-2xl">Making World Wide Cinema smarter and more advanced than any other platform.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { icon: <Brain />, title: "AI Smart Recommendation", desc: "Automatically suggests videos based on your unique interests and watch history." },
                { icon: <Languages />, title: "AI Voice Dubbing", desc: "Instantly convert videos into English, Hindi, Spanish, or Chinese using AI voice technology." },
                { icon: <Subtitles />, title: "AI Automatic Subtitles", desc: "Generate accurate subtitles in multiple languages automatically for every video." },
                { icon: <Image />, title: "AI Thumbnail Generator", desc: "AI detects the best scenes and action moments to create high-quality thumbnails." },
                { icon: <Zap />, title: "AI Smart Search", desc: "Find content by dialogue, scene, or mood. Just describe what you're looking for." },
                { icon: <ShieldCheck />, title: "AI Content Detection", desc: "Automatically checks for copyright, quality, and inappropriate content to protect creators." }
              ].map((feature, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ y: -10 }}
                  className="p-8 bg-white/5 border border-white/10 rounded-3xl hover:border-brand-gold/50 transition-colors group"
                >
                  <div className="w-12 h-12 rounded-xl bg-brand-gold/10 flex items-center justify-center text-brand-gold mb-6 group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-serif italic mb-3">{feature.title}</h3>
                  <p className="text-sm text-white/40 leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>

            <div className="mt-16 p-8 bg-brand-gold rounded-3xl flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="text-brand-dark">
                <h3 className="text-2xl font-serif italic mb-2">Ready to experience the future?</h3>
                <p className="font-medium opacity-80">Join CineGlobe and use our AI tools to elevate your filmmaking.</p>
              </div>
              <button 
                onClick={() => setShowAILab(true)}
                className="px-8 py-4 bg-brand-dark text-brand-gold rounded-xl font-bold hover:scale-105 transition-transform shadow-2xl"
              >
                Open AI Lab
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-20 px-6 bg-black/20">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-brand-gold rounded-full flex items-center justify-center">
                  <Play className="text-brand-dark fill-brand-dark w-4 h-4 ml-0.5" />
                </div>
                <h1 className="text-xl font-serif italic font-bold">CineGlobe</h1>
              </div>
              <p className="text-sm text-white/40 leading-relaxed">
                A premium platform for global cinema and community creators. 
                Discover, share, and celebrate the art of filmmaking.
              </p>
              <div className="flex flex-col gap-3">
                <a 
                  href="https://play.google.com/store/apps/details?id=com.cineglobe.app" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-brand-gold text-brand-dark px-6 py-2 rounded-full font-bold text-sm hover:scale-105 transition-transform shadow-lg shadow-brand-gold/20 w-fit"
                >
                  <img src="https://upload.wikimedia.org/wikipedia/commons/d/d0/Google_Play_Arrow_logo.svg" alt="" className="w-4 h-4" />
                  Google Play
                </a>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-xs font-bold uppercase tracking-widest text-brand-gold">SRWCP Movies</h4>
              <ul className="space-y-3">
                <li><a href="https://www.youtube.com/@srwcptelugumovies" target="_blank" className="text-sm text-white/40 hover:text-white transition-colors">Telugu Movies</a></li>
                <li><a href="https://www.youtube.com/@srwcpHindimovies" target="_blank" className="text-sm text-white/40 hover:text-white transition-colors">Hindi Movies</a></li>
                <li><a href="https://www.youtube.com/@srwcpEnglishmovies" target="_blank" className="text-sm text-white/40 hover:text-white transition-colors">English Movies</a></li>
              </ul>
            </div>

            <div className="space-y-6">
              <h4 className="text-xs font-bold uppercase tracking-widest text-brand-gold">SRWCP Music</h4>
              <ul className="space-y-3">
                <li><a href="https://www.youtube.com/@srworldcinemaproductions-t1m" target="_blank" className="text-sm text-white/40 hover:text-white transition-colors">Telugu Music</a></li>
                <li><a href="https://www.youtube.com/@srworldcinemaproductions-h1m" target="_blank" className="text-sm text-white/40 hover:text-white transition-colors">Hindi Music</a></li>
                <li><a href="https://www.youtube.com/@srworldcinemaproductions-e1m" target="_blank" className="text-sm text-white/40 hover:text-white transition-colors">English Music</a></li>
              </ul>
            </div>

            <div className="space-y-6">
              <h4 className="text-xs font-bold uppercase tracking-widest text-brand-gold">Connect</h4>
              <ul className="space-y-3">
                <li><a href="https://youtube.com/@Filmlover_Telugufilmmaker." target="_blank" className="text-sm text-white/40 hover:text-white transition-colors">Personal Channel</a></li>
                <li><a href="https://rangusridharfilmmaker.blogspot.com" target="_blank" className="text-sm text-white/40 hover:text-white transition-colors">Official Blog</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[10px] text-white/20 uppercase tracking-widest font-bold">
              © 2026 CineGlobe x SRWCP Studio. All Rights Reserved.
            </p>
            <div className="flex gap-6">
              <a href="#" className="text-[10px] text-white/20 hover:text-brand-gold uppercase tracking-widest font-bold transition-colors">Privacy</a>
              <a href="#" className="text-[10px] text-white/20 hover:text-brand-gold uppercase tracking-widest font-bold transition-colors">Terms</a>
            </div>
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
                  className="aspect-[2/3] rounded-2xl overflow-hidden shadow-2xl shadow-brand-gold/10 relative group"
                >
                  <AnimatePresence mode="wait">
                    {!showTrailer ? (
                      <motion.img
                        key="poster"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        src={selectedMovie.posterUrl}
                        alt={selectedMovie.title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <motion.div
                        key="trailer"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="w-full h-full bg-black"
                      >
                        <iframe
                          src={`${selectedMovie.trailerUrl}?autoplay=1`}
                          title={`${selectedMovie.title} Trailer`}
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-view"
                          allowFullScreen
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  {selectedMovie.trailerUrl && !showTrailer && (
                    <button 
                      onClick={() => setShowTrailer(true)}
                      className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/60 transition-colors"
                    >
                      <div className="w-20 h-20 rounded-full bg-brand-gold flex items-center justify-center shadow-2xl shadow-brand-gold/50 scale-90 group-hover:scale-100 transition-transform">
                        <Play className="w-8 h-8 fill-brand-dark text-brand-dark ml-1" />
                      </div>
                    </button>
                  )}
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
                    <div className="flex items-center gap-2 bg-brand-gold/10 px-3 py-1 rounded-full border border-brand-gold/20">
                      <div className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => {
                          const rating = parseFloat(selectedMovie.rating);
                          const starValue = (i + 1) * 2;
                          const isFull = rating >= starValue;
                          const isHalf = !isFull && rating >= starValue - 1;
                          
                          return (
                            <Star 
                              key={i} 
                              className={cn(
                                "w-3.5 h-3.5",
                                isFull ? "fill-brand-gold text-brand-gold" : 
                                isHalf ? "fill-brand-gold/50 text-brand-gold" : "text-white/20"
                              )} 
                            />
                          );
                        })}
                      </div>
                      <span className="text-brand-gold font-bold text-sm">{selectedMovie.rating}</span>
                    </div>
                    <span className="text-white/40">•</span>
                    <span className="text-white/60 text-sm">{selectedMovie.language}</span>
                    {selectedMovie.views !== undefined && (
                      <>
                        <span className="text-white/40">•</span>
                        <div className="flex items-center gap-1 text-white/60 text-sm">
                          <Eye className="w-4 h-4" />
                          {selectedMovie.views.toLocaleString()} Views
                        </div>
                      </>
                    )}
                  </div>

                  <h2 className="text-5xl md:text-7xl font-serif italic mb-8 leading-tight">{selectedMovie.title}</h2>
                  
                  <div className="flex flex-wrap gap-3 mb-10">
                    {selectedMovie.genre.map((g) => (
                      <span 
                        key={g} 
                        className="px-4 py-1.5 rounded-full bg-brand-gold/10 border border-brand-gold/30 text-brand-gold text-[10px] font-bold uppercase tracking-[0.15em] shadow-sm shadow-brand-gold/5"
                      >
                        {g}
                      </span>
                    ))}
                    {selectedMovie.isCommunity && (
                      <button className="px-4 py-1.5 rounded-full bg-brand-gold text-brand-dark text-[10px] font-bold uppercase tracking-[0.15em] hover:scale-105 transition-transform">
                        Subscribe
                      </button>
                    )}
                  </div>

                  <p className="text-xl text-white/70 font-light leading-relaxed mb-12 max-w-3xl">
                    {selectedMovie.synopsis}
                  </p>

                  <div className="space-y-12 mb-12">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 border-t border-white/10 pt-8">
                      <div>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 rounded-lg bg-brand-gold/10">
                            <User className="w-5 h-5 text-brand-gold" />
                          </div>
                          <h5 className="text-xs uppercase tracking-[0.2em] text-white/40 font-bold">Director</h5>
                        </div>
                        <p className="text-2xl font-serif italic text-white">{selectedMovie.director}</p>
                      </div>

                      <div>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 rounded-lg bg-brand-gold/10">
                            <Clock className="w-5 h-5 text-brand-gold" />
                          </div>
                          <h5 className="text-xs uppercase tracking-[0.2em] text-white/40 font-bold">Runtime</h5>
                        </div>
                        <p className="text-2xl font-serif italic text-white">{selectedMovie.runtime}</p>
                      </div>

                      {selectedMovie.producers && (
                        <div>
                          <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-brand-gold/10">
                              <TrendingUp className="w-5 h-5 text-brand-gold" />
                            </div>
                            <h5 className="text-xs uppercase tracking-[0.2em] text-white/40 font-bold">Producers</h5>
                          </div>
                          <p className="text-lg font-serif italic text-white/80">{selectedMovie.producers.join(' & ')}</p>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-white/10 pt-8">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 rounded-lg bg-brand-gold/10">
                          <Users className="w-5 h-5 text-brand-gold" />
                        </div>
                        <h5 className="text-xs uppercase tracking-[0.2em] text-white/40 font-bold">Cast</h5>
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {selectedMovie.cast.map((actor) => (
                          <span 
                            key={actor} 
                            className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white/70 hover:bg-white/10 hover:border-brand-gold/30 transition-all"
                          >
                            {actor}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                    <div className="flex items-center gap-6">
                      <button className="bg-brand-gold text-brand-dark px-10 py-4 rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform">
                        <Play className="w-5 h-5 fill-brand-dark" /> Watch Now
                      </button>

                      {selectedMovie.trailerUrl && !showTrailer && (
                        <button 
                          onClick={() => setShowTrailer(true)}
                          className="flex items-center gap-2 text-white/60 hover:text-brand-gold transition-colors font-bold"
                        >
                          <Play className="w-5 h-5" />
                          Watch Trailer
                        </button>
                      )}
                      
                      {selectedMovie.trailerUrl && showTrailer && (
                        <button 
                          onClick={() => setShowTrailer(false)}
                          className="flex items-center gap-2 text-white/60 hover:text-brand-gold transition-colors font-bold"
                        >
                          <ChevronRight className="w-5 h-5 rotate-180" />
                          Back to Poster
                        </button>
                      )}

                      {selectedMovie.imdbUrl && (
                        <a 
                          href={selectedMovie.imdbUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-white/60 hover:text-brand-gold transition-colors font-bold"
                        >
                          <ExternalLink className="w-5 h-5" />
                          View on IMDb
                        </a>
                      )}

                      <div className="flex items-center gap-4 ml-auto">
                        <button 
                          onClick={() => handleShare(selectedMovie)}
                          className="w-14 h-14 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors relative group"
                          title="Share Movie"
                        >
                          {copied ? <Check className="w-6 h-6 text-emerald-500" /> : <Share2 className="w-6 h-6" />}
                          {copied && (
                            <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap">
                              Link Copied!
                            </span>
                          )}
                        </button>
                        <button className="w-14 h-14 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
                          <TrendingUp className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Edit Modal */}
      <AnimatePresence>
        {showAILab && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-brand-dark/95 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white/5 border border-white/10 p-8 rounded-3xl w-full max-w-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-gold/0 via-brand-gold to-brand-gold/0" />
              
              <button
                onClick={() => setShowAILab(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 rounded-2xl bg-brand-gold/20">
                  <Sparkles className="w-6 h-6 text-brand-gold" />
                </div>
                <div>
                  <h3 className="text-2xl font-serif italic">AI Innovation Lab</h3>
                  <p className="text-sm text-white/40">Next-generation cinema tools powered by Gemini</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                  <h4 className="flex items-center gap-2 text-brand-gold font-bold mb-4">
                    <Zap className="w-4 h-4" /> AI Smart Search
                  </h4>
                  <p className="text-sm text-white/60 mb-4">Search by dialogue, scene description, or mood (e.g., "romantic scene in the rain")</p>
                  <form onSubmit={handleAiSearch} className="relative">
                    <input
                      type="text"
                      placeholder="Describe a scene or dialogue..."
                      className="w-full bg-brand-dark border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors pr-12"
                      value={aiSearchQuery}
                      onChange={(e) => setAiSearchQuery(e.target.value)}
                    />
                    <button 
                      type="submit"
                      disabled={isAiSearching}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-brand-gold text-brand-dark rounded-lg hover:scale-105 transition-transform disabled:opacity-50"
                    >
                      {isAiSearching ? <div className="w-4 h-4 border-2 border-brand-dark border-t-transparent animate-spin rounded-full" /> : <Search className="w-4 h-4" />}
                    </button>
                  </form>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-6 bg-white/5 rounded-2xl border border-white/10 group cursor-pointer hover:border-brand-gold/30 transition-colors">
                    <Video className="w-6 h-6 text-brand-gold mb-3" />
                    <h5 className="font-bold mb-1">Video Highlights</h5>
                    <p className="text-[10px] text-white/40">Auto-generate teasers and trailers from your films.</p>
                  </div>
                  <div className="p-6 bg-white/5 rounded-2xl border border-white/10 group cursor-pointer hover:border-brand-gold/30 transition-colors">
                    <MessageSquare className="w-6 h-6 text-brand-gold mb-3" />
                    <h5 className="font-bold mb-1">Script Analysis</h5>
                    <p className="text-[10px] text-white/40">Upload your script for story strength and genre analysis.</p>
                  </div>
                </div>

                <div className="p-4 bg-brand-gold/10 rounded-xl border border-brand-gold/20 flex items-center gap-3">
                  <Info className="w-5 h-5 text-brand-gold shrink-0" />
                  <p className="text-[10px] text-brand-gold/80 italic">
                    "AI Virtual Actors & AI Movie Creation System" is coming soon to Hollywood level technology!
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showProfileModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-brand-dark/95 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white/5 border border-white/10 p-8 rounded-3xl w-full max-w-md relative"
            >
              <button
                onClick={() => setShowProfileModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-24 h-24 bg-brand-gold rounded-full flex items-center justify-center mb-4 shadow-lg shadow-brand-gold/20 relative group">
                  <img src={profileForm.avatarUrl || currentUser?.avatarUrl} alt="" className="w-full h-full rounded-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <label className="p-2 bg-brand-gold text-brand-dark rounded-full cursor-pointer hover:scale-110 transition-transform">
                      <Upload className="w-4 h-4" />
                      <input type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                    </label>
                    <button 
                      type="button"
                      onClick={handleDeleteAvatar}
                      className="p-2 bg-red-500 text-white rounded-full hover:scale-110 transition-transform"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <h3 className="text-2xl font-serif italic">Edit Profile</h3>
                <p className="text-sm text-white/40">Update your creator details</p>
              </div>

              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Name</label>
                  <input
                    required
                    type="text"
                    placeholder="Your Name"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Email</label>
                  <input
                    required
                    type="email"
                    placeholder="your@email.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({...profileForm, email: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Avatar URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                    value={profileForm.avatarUrl}
                    onChange={(e) => setProfileForm({...profileForm, avatarUrl: e.target.value})}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold mt-4 hover:scale-[1.02] transition-transform shadow-xl shadow-brand-gold/20"
                >
                  Save Changes
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showAuthModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-brand-dark/95 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white/5 border border-white/10 p-8 rounded-3xl w-full max-w-md relative"
            >
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-16 h-16 bg-brand-gold rounded-full flex items-center justify-center mb-4 shadow-lg shadow-brand-gold/20">
                  <User className="w-8 h-8 text-brand-dark" />
                </div>
                <h3 className="text-2xl font-serif italic">Join CineGlobe</h3>
                <p className="text-sm text-white/40">Start sharing your films with the world</p>
              </div>

              <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Name</label>
                  <input
                    required
                    type="text"
                    placeholder="Your Name"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                    value={authForm.name}
                    onChange={(e) => setAuthForm({...authForm, name: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Email</label>
                  <input
                    required
                    type="email"
                    placeholder="your@email.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                    value={authForm.email}
                    onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold mt-4 hover:scale-[1.02] transition-transform shadow-xl shadow-brand-gold/20"
                >
                  Create Account
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-brand-dark/95 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white/5 border border-white/10 p-8 rounded-3xl w-full max-w-xl relative"
            >
              <button
                onClick={() => setShowUploadModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 rounded-2xl bg-brand-gold/20">
                  <Upload className="w-6 h-6 text-brand-gold" />
                </div>
                <div>
                  <h3 className="text-2xl font-serif italic">Submit Your Film</h3>
                  <p className="text-sm text-white/40">Share your creation with the world</p>
                </div>
              </div>

              <form onSubmit={handleUpload} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Title</label>
                    <input
                      required
                      type="text"
                      placeholder="Film Title"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                      value={uploadForm.title}
                      onChange={(e) => setUploadForm({...uploadForm, title: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Content Type</label>
                    <select
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                      value={uploadForm.type}
                      onChange={(e) => setUploadForm({...uploadForm, type: e.target.value})}
                    >
                      <option value="Short Film" className="bg-brand-dark">Short Film</option>
                      <option value="Web Series" className="bg-brand-dark">Web Series</option>
                      <option value="Film" className="bg-brand-dark">Film</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Director</label>
                    <input
                      required
                      type="text"
                      placeholder="Your Name"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                      value={uploadForm.director}
                      onChange={(e) => setUploadForm({...uploadForm, director: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Poster URL (Optional)</label>
                    <input
                      type="url"
                      placeholder="Image URL"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                      value={uploadForm.posterUrl}
                      onChange={(e) => setUploadForm({...uploadForm, posterUrl: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Synopsis</label>
                  <textarea
                    required
                    placeholder="Tell us about your film..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors h-24 resize-none"
                    value={uploadForm.synopsis}
                    onChange={(e) => setUploadForm({...uploadForm, synopsis: e.target.value})}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Trailer URL (YouTube Embed)</label>
                  <input
                    required
                    type="url"
                    placeholder="https://www.youtube.com/embed/..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                    value={uploadForm.trailerUrl}
                    onChange={(e) => setUploadForm({...uploadForm, trailerUrl: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Video File</label>
                    <input
                      type="file"
                      accept="video/*"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-brand-gold/50 transition-colors file:bg-brand-gold/10 file:border-0 file:text-brand-gold file:text-[10px] file:font-bold file:uppercase file:tracking-widest file:px-3 file:py-1 file:rounded-lg file:mr-3 cursor-pointer"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Poster Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-brand-gold/50 transition-colors file:bg-brand-gold/10 file:border-0 file:text-brand-gold file:text-[10px] file:font-bold file:uppercase file:tracking-widest file:px-3 file:py-1 file:rounded-lg file:mr-3 cursor-pointer"
                      onChange={(e) => setPosterFile(e.target.files?.[0] || null)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest text-white/40 font-bold ml-1">Genres</label>
                  <input
                    required
                    type="text"
                    placeholder="Drama, Action, Romance..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-gold/50 transition-colors"
                    value={uploadForm.genre}
                    onChange={(e) => setUploadForm({...uploadForm, genre: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4 p-4 bg-brand-gold/5 rounded-2xl border border-brand-gold/10">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <div className="p-2 rounded-lg bg-brand-gold/10">
                      <Image className="w-4 h-4 text-brand-gold" />
                    </div>
                    <p className="text-[8px] uppercase tracking-widest font-bold text-white/60">AI Thumbnail</p>
                    <input type="checkbox" className="accent-brand-gold" />
                  </div>
                  <div className="flex flex-col items-center gap-2 text-center">
                    <div className="p-2 rounded-lg bg-brand-gold/10">
                      <Subtitles className="w-4 h-4 text-brand-gold" />
                    </div>
                    <p className="text-[8px] uppercase tracking-widest font-bold text-white/60">AI Subtitles</p>
                    <input type="checkbox" className="accent-brand-gold" />
                  </div>
                  <div className="flex flex-col items-center gap-2 text-center">
                    <div className="p-2 rounded-lg bg-brand-gold/10">
                      <Languages className="w-4 h-4 text-brand-gold" />
                    </div>
                    <p className="text-[8px] uppercase tracking-widest font-bold text-white/60">AI Dubbing</p>
                    <input type="checkbox" className="accent-brand-gold" />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isUploading}
                  className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold mt-4 hover:scale-[1.02] transition-transform shadow-xl shadow-brand-gold/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-brand-dark/30 border-t-brand-dark rounded-full animate-spin" />
                      Uploading...
                    </>
                  ) : 'Submit Film'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Biography Modal */}
      <AnimatePresence>
        {showBioModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBioModal(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-5xl max-h-[90vh] bg-brand-dark border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
                <div className="flex items-center gap-3">
                  <Award className="w-5 h-5 text-brand-gold" />
                  <h2 className="text-xl font-serif italic">Creator Biography: Sridher Rangu</h2>
                </div>
                <button 
                  onClick={() => setShowBioModal(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto p-8 md:p-12 no-scrollbar">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                  {/* Main Content */}
                  <div className="lg:col-span-2 space-y-12">
                    <section>
                      <h1 className="text-4xl md:text-5xl font-serif italic mb-6 border-b border-white/10 pb-4">Sridher Rangu</h1>
                      <p className="text-white/70 leading-relaxed text-lg">
                        Sridher Rangu is an Indian film director, writer, dancer, and actor known for his work in independent cinema and short films. 
                        He is the founder of <strong>Sridher Rangu World Cinema Productions</strong>, through which he creates short films, music content, 
                        and digital media in Telugu, Hindi, and English languages.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-xl font-serif italic mb-4 text-brand-gold border-l-4 border-brand-gold pl-4">Early Life</h3>
                      <p className="text-white/60 leading-relaxed mb-4">
                        Sridher Rangu developed a strong interest in arts and cinema during his childhood. His father was involved in stage dramas, 
                        and Sridher grew up watching stage preparations, costumes, and performances at home. This early exposure to theatre inspired his creative journey.
                      </p>
                      <p className="text-white/60 leading-relaxed mb-4">
                        While studying in the third grade, he watched the film <em>Jurassic Park</em>, which sparked his curiosity about filmmaking and visual creation. 
                        After learning that such creations were possible through direction and filmmaking techniques, he decided to pursue a career as a film director.
                      </p>
                      <p className="text-white/60 leading-relaxed">
                        From a young age, he also practiced singing, dancing, acting, and writing. By the time he was in the seventh grade, 
                        he had started writing love stories and creative scripts.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-xl font-serif italic mb-4 text-brand-gold border-l-4 border-brand-gold pl-4">Education</h3>
                      <p className="text-white/60 leading-relaxed mb-4">
                        Sridher Rangu completed his schooling in Telangana, India.
                      </p>
                      <ul className="space-y-2 text-white/60 list-disc pl-6 mb-6">
                        <li><strong>Nursery – 1st Class:</strong> Sri Vivekananda High School, Godavarikhani</li>
                        <li><strong>2nd – 3rd Class:</strong> Santosh Vidya Niketan, Godavarikhani</li>
                        <li><strong>4th – 7th Class:</strong> U.P.S.E School, Velishalapalli, Jayashankar Bhupalpally</li>
                        <li><strong>8th – 10th Class:</strong> Sadhana High School, Bhupalpally</li>
                      </ul>
                      <p className="text-white/60 leading-relaxed mb-4">
                        He completed his Intermediate (CGA) at a junior college in Himayatnagar, Hyderabad.
                      </p>
                      <p className="text-white/60 leading-relaxed">
                        Later, he pursued a <strong>Bachelor of Fine Arts (BFA)</strong> in Applied Arts and Film Making at Sri Venkateswara College of Fine Arts, 
                        located in Madhapur, Hi-Tech City, Hyderabad.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-xl font-serif italic mb-4 text-brand-gold border-l-4 border-brand-gold pl-4">Career</h3>
                      <p className="text-white/60 leading-relaxed mb-4">
                        After completing his 10th class, Sridher Rangu entered the film industry through his father’s friend Bhimesh. 
                        Observing the challenges faced by many newcomers due to lack of technical knowledge, he decided to strengthen his creative 
                        and technical skills by studying film and art professionally.
                      </p>
                      <p className="text-white/60 leading-relaxed mb-4">
                        During his student life, he directed and worked on several short films, which received positive recognition and appreciation.
                      </p>
                      <p className="text-white/60 leading-relaxed mb-4">
                        He later worked as an Associate Director in Telugu films including:
                      </p>
                      <ul className="space-y-2 text-white/60 list-disc pl-6">
                        <li><strong>Iddari Madhya 18</strong> – Directed by Nani Acharya</li>
                        <li><strong>Raj Kahani</strong> – Directed by Raj Karthik</li>
                      </ul>
                      <p className="text-white/60 leading-relaxed mt-4">
                        Apart from films, he has also directed cover songs and digital video projects.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-xl font-serif italic mb-4 text-brand-gold border-l-4 border-brand-gold pl-4">Breakthrough and Challenges</h3>
                      <p className="text-white/60 leading-relaxed">
                        At a stage when his career was progressing, Sridher Rangu met with an accident that caused a serious leg injury and required 
                        a long period of bed rest. During that difficult time, he began learning AI-based digital creative tools and filmmaking technologies, 
                        which later helped him continue his creative journey.
                      </p>
                    </section>

                    <section>
                      <h3 className="text-xl font-serif italic mb-6 text-brand-gold border-l-4 border-brand-gold pl-4">Filmography</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm border-collapse">
                          <thead>
                            <tr className="border-b border-white/10 bg-white/5">
                              <th className="p-3 font-bold uppercase tracking-widest text-[10px] text-white/40">Year</th>
                              <th className="p-3 font-bold uppercase tracking-widest text-[10px] text-white/40">Title</th>
                              <th className="p-3 font-bold uppercase tracking-widest text-[10px] text-white/40">Role</th>
                              <th className="p-3 font-bold uppercase tracking-widest text-[10px] text-white/40">Notes</th>
                            </tr>
                          </thead>
                          <tbody className="text-white/60">
                            <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="p-3">2024</td>
                              <td className="p-3 font-bold text-brand-gold italic">Dot… Dot… Dot…?</td>
                              <td className="p-3">Director, Writer</td>
                              <td className="p-3">Telugu Short Film</td>
                            </tr>
                            <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="p-3">2016</td>
                              <td className="p-3 font-bold text-brand-gold italic">Save Life</td>
                              <td className="p-3">Director, Writer</td>
                              <td className="p-3">Social Awareness Film</td>
                            </tr>
                            <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="p-3">-</td>
                              <td className="p-3 font-bold text-brand-gold italic">Iddari Madhya 18</td>
                              <td className="p-3">Associate Director</td>
                              <td className="p-3">Feature Film</td>
                            </tr>
                            <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="p-3">-</td>
                              <td className="p-3 font-bold text-brand-gold italic">Raj Kahani</td>
                              <td className="p-3">Associate Director</td>
                              <td className="p-3">Feature Film</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </section>

                    <section>
                      <h3 className="text-xl font-serif italic mb-4 text-brand-gold border-l-4 border-brand-gold pl-4">Personal Vision</h3>
                      <p className="text-white/60 leading-relaxed italic">
                        "Sridher Rangu aims to create emotionally powerful and meaningful cinema with strong storytelling and high-quality filmmaking."
                      </p>
                    </section>

                    <section>
                      <h3 className="text-xl font-serif italic mb-4 text-brand-gold border-l-4 border-brand-gold pl-4">External Links</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <a href="https://www.youtube.com/@srwcptelugumovies" target="_blank" className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-gold/50 transition-colors group">
                          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white">
                            <Play className="w-5 h-5 fill-white" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">YouTube</p>
                            <p className="text-sm font-medium group-hover:text-brand-gold">SRWCP Telugu Movies</p>
                          </div>
                        </a>
                        <a href="https://www.youtube.com/@srwcpHindimovies" target="_blank" className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-gold/50 transition-colors group">
                          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white">
                            <Play className="w-5 h-5 fill-white" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">YouTube</p>
                            <p className="text-sm font-medium group-hover:text-brand-gold">SRWCP Hindi Movies</p>
                          </div>
                        </a>
                        <a href="https://www.youtube.com/@srwcpEnglishmovies" target="_blank" className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-gold/50 transition-colors group">
                          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white">
                            <Play className="w-5 h-5 fill-white" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">YouTube</p>
                            <p className="text-sm font-medium group-hover:text-brand-gold">SRWCP English Movies</p>
                          </div>
                        </a>
                        <a href="https://www.youtube.com/@srworldcinemaproductions-t1m" target="_blank" className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-gold/50 transition-colors group">
                          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white">
                            <TrendingUp className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">YouTube</p>
                            <p className="text-sm font-medium group-hover:text-brand-gold">SRWCP Telugu Music</p>
                          </div>
                        </a>
                        <a href="https://www.youtube.com/@srworldcinemaproductions-h1m" target="_blank" className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-gold/50 transition-colors group">
                          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white">
                            <TrendingUp className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">YouTube</p>
                            <p className="text-sm font-medium group-hover:text-brand-gold">SRWCP Hindi Music</p>
                          </div>
                        </a>
                        <a href="https://www.youtube.com/@srworldcinemaproductions-e1m" target="_blank" className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-gold/50 transition-colors group">
                          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white">
                            <TrendingUp className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">YouTube</p>
                            <p className="text-sm font-medium group-hover:text-brand-gold">SRWCP English Music</p>
                          </div>
                        </a>
                        <a href="https://www.youtube.com/@Filmlover_Telugufilmmaker" target="_blank" className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-gold/50 transition-colors group">
                          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-white">
                            <Play className="w-5 h-5 fill-white" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">YouTube</p>
                            <p className="text-sm font-medium group-hover:text-brand-gold">Filmlover Telugu Filmmaker</p>
                          </div>
                        </a>
                        <a href="https://www.facebook.com/share/1APCupXsnD/" target="_blank" className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-gold/50 transition-colors group">
                          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white">
                            <Share2 className="w-5 h-5 fill-white" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">Facebook</p>
                            <p className="text-sm font-medium group-hover:text-brand-gold">Sridher Rangu Official</p>
                          </div>
                        </a>
                        <a href="https://x.com/sridherrangu" target="_blank" className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-gold/50 transition-colors group">
                          <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white border border-white/20">
                            <Twitter className="w-5 h-5 fill-white" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">X (Twitter)</p>
                            <p className="text-sm font-medium group-hover:text-brand-gold">@sridherrangu</p>
                          </div>
                        </a>
                        <a href="https://www.instagram.com/sridharrangugoud.369" target="_blank" className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 hover:border-brand-gold/50 transition-colors group">
                          <div className="w-10 h-10 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 rounded-full flex items-center justify-center text-white">
                            <Heart className="w-5 h-5 fill-white" />
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-widest text-white/40">Instagram</p>
                            <p className="text-sm font-medium group-hover:text-brand-gold">@sridharrangugoud.369</p>
                          </div>
                        </a>
                      </div>
                    </section>
                  </div>

                  {/* Sidebar / Infobox */}
                  <div className="space-y-8">
                    <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden">
                      <div className="bg-brand-gold p-4 text-brand-dark text-center font-serif italic font-bold text-xl">
                        Sridher Rangu
                      </div>
                      <div className="p-6 space-y-6">
                        <div className="aspect-square rounded-2xl overflow-hidden border-2 border-brand-gold/20">
                          <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=1000&auto=format&fit=crop" alt="Sridher Rangu" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        
                        <div className="space-y-4">
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Born</p>
                            <p className="text-sm text-white/80">Telangana, India</p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Occupation</p>
                            <p className="text-sm text-white/80">Director, Writer, Actor, Dancer</p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Education</p>
                            <p className="text-sm text-white/80">Bachelor of Fine Arts (BFA)</p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Organization</p>
                            <p className="text-sm text-white/80">SRWCP Studio</p>
                          </div>
                          <div>
                            <p className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Contact</p>
                            <p className="text-sm text-brand-gold">+91 9293158191</p>
                            <p className="text-xs text-white/40 break-all">worldcinemaproductionssridherr@gmail.com</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-brand-gold/10 border border-brand-gold/20 rounded-3xl p-6">
                      <h4 className="text-sm font-serif italic text-brand-gold mb-4 flex items-center gap-2">
                        <Award className="w-4 h-4" /> Awards & Recognition
                      </h4>
                      <ul className="space-y-4">
                        <li className="flex gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-gold mt-1.5 shrink-0" />
                          <p className="text-xs text-white/70 leading-relaxed">
                            <strong>Most Viewed Indie Film #2</strong> - Filminity Awards for <em>Dot... Dot... Dot...?</em>
                          </p>
                        </li>
                        <li className="flex gap-3">
                          <div className="w-1.5 h-1.5 rounded-full bg-brand-gold mt-1.5 shrink-0" />
                          <p className="text-xs text-white/70 leading-relaxed">
                            <strong>Social Impact Recognition</strong> - For <em>Save Life With Your Blood Donation</em> awareness campaign.
                          </p>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
