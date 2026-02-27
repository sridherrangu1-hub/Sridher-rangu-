import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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
}

export const searchMovies = async (query: string, language: string = "English"): Promise<Movie[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Search for movies related to "${query}". Return a JSON array of 6 movies. 
    Translate all text content (title, synopsis, genre, director) into ${language}.
    Each movie object must have: id (string), title (string), year (string), genre (array of strings), rating (string), synopsis (string), posterUrl (string - use a high quality placeholder from picsum or similar), language (string), director (string), cast (array of strings).`,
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

export const getTrendingMovies = async (language: string = "English"): Promise<Movie[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `List 8 trending movies globally right now. 
    Translate all text content into ${language}.
    Each movie object must have: id (string), title (string), year (string), genre (array of strings), rating (string), synopsis (string), posterUrl (string - use a high quality placeholder from picsum or similar), language (string), director (string), cast (array of strings).`,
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
