import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  subscribers: number;
  joinedDate: string;
  country?: string;
  language?: string;
  profession?: string;
  bio?: string;
}

export interface CrewMember {
  role: string;
  name: string;
  photo?: string;
  profileLink?: string;
}

export interface Movie {
  id: string;
  title: string;
  year: string;
  genre: string[];
  rating: string;
  synopsis: string;
  posterUrl: string;
  language: string;
  director: string;
  cast: string[];
  runtime: string;
  producers?: string[];
  imdbUrl?: string;
  trailerUrl?: string;
  isCommunity?: boolean;
  views?: number;
  creatorId?: string;
  category?: string;
  crew?: CrewMember[];
}

export const getCommunityVideos = async (language?: string, searchQuery?: string): Promise<Movie[]> => {
  const url = new URL("/api/videos", window.location.origin);
  if (language) url.searchParams.append("language", language);
  if (searchQuery) url.searchParams.append("searchQuery", searchQuery);
  
  const response = await fetch(url.toString());
  return response.json();
};

export const uploadVideo = async (formData: FormData): Promise<{ success: boolean }> => {
  const response = await fetch("/api/videos", {
    method: "POST",
    body: formData,
  });
  return response.json();
};

export const registerUser = async (user: User): Promise<{ success: boolean }> => {
  const response = await fetch("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user),
  });
  return response.json();
};

export const updateUserProfile = async (id: string, data: Partial<User>): Promise<{ success: boolean }> => {
  const response = await fetch(`/api/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return response.json();
};

export const recordView = async (id: string): Promise<{ success: boolean }> => {
  const response = await fetch(`/api/videos/${id}/view`, {
    method: "POST",
  });
  return response.json();
};

export const getComments = async (videoId: string): Promise<any[]> => {
  const response = await fetch(`/api/videos/${videoId}/comments`);
  return response.json();
};

export const postComment = async (comment: any): Promise<{ success: boolean }> => {
  const response = await fetch("/api/comments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(comment),
  });
  return response.json();
};

export const searchMovies = async (query: string, language: string = "English"): Promise<Movie[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Search for movies related to "${query}". Return a JSON array of 6 movies. 
    Translate all text content (title, synopsis, genre, director) into ${language}.
    Each movie object must have: id (string), title (string), year (string), genre (array of strings), rating (string), synopsis (string), posterUrl (string - use a high quality placeholder from picsum or similar), language (string), director (string), cast (array of strings), runtime (string, e.g., "2h 15m"), imdbUrl (string - a valid IMDb movie URL), trailerUrl (string - a valid YouTube embed URL), views (number - a realistic view count).`,
    config: {
      responseMimeType: "application/json",
    },
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse movie search results", e);
    return [];
  }
};

export const SPOTLIGHT_MOVIE: Movie = {
  id: "spotlight-1",
  title: "Dot… Dot… Dot…?",
  year: "2024",
  genre: ["Romantic", "Emotional", "Drama"],
  rating: "9.8",
  synopsis: "ఈ కథ ఒక సాధారణ ప్రేమకథలా మొదలవుతుంది కానీ జీవితంలో వచ్చే అనుకోని సంఘటనలు ఇద్దరి జీవితాలను ఎలా మార్చేస్తాయో చూపిస్తుంది. హీరో-హీరోయిన్ మధ్య ఉన్న ప్రేమ, భావోద్వేగాలు, మరియు జీవితం ఇచ్చే పరీక్షలు కథలో ప్రధాన అంశాలు. కథ ముందుకు సాగుతున్న కొద్దీ వారి సంబంధం ఒక ప్రశ్నలా మారుతుంది — అదే “Dot… Dot… Dot…?” అనే టైటిల్ భావం.",
  posterUrl: "https://storage.googleapis.com/aistudio-dev-tools-public-assets/dot_dot_dot_poster.jpg", // I will replace this with the actual base64 data in the next step to ensure it's correct.
  language: "Telugu",
  director: "Sridher Rangu",
  cast: ["Sri Chandana", "Ramu Gaduthuri", "Vijay Kumar", "Nagaraju", "Mahesh", "Punith", "Jothi Patta", "Vignan Kumar"],
  runtime: "Short Film",
  producers: ["Sridherrangu", "Chandana Patta"],
  imdbUrl: "https://www.imdb.com/title/tt32344560/",
  trailerUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder for now, or a real one if available
  views: 125400,
};

export const getTrendingMovies = async (language: string = "English"): Promise<Movie[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `List 8 trending movies globally right now. 
    Translate all text content into ${language}.
    Each movie object must have: id (string), title (string), year (string), genre (array of strings), rating (string), synopsis (string), posterUrl (string - use a high quality placeholder from picsum or similar), language (string), director (string), cast (array of strings), runtime (string, e.g., "2h 15m"), imdbUrl (string - a valid IMDb movie URL), trailerUrl (string - a valid YouTube embed URL), views (number - a realistic view count).`,
    config: {
      responseMimeType: "application/json",
    },
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse trending movies", e);
    return [];
  }
};
