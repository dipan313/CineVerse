import { Movie } from '../types/movie';
import { allMultilingualCatalog } from '../data/allMovies';

export const imdbMasterCatalog: Movie[] = allMultilingualCatalog;

class MovieApiService {
  /**
   * Search curated catalog by IMDb ID, English title, or Native Language title
   */
  async searchMovieOnline(query: string): Promise<Movie | null> {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return null;

    const found = imdbMasterCatalog.find(
      m => m.imdbId.toLowerCase() === trimmed ||
           m.title.toLowerCase().includes(trimmed) ||
           (m.originalTitle && m.originalTitle.toLowerCase().includes(trimmed))
    );
    return found || null;
  }

  /**
   * Load curated catalog, merging any saved list from localStorage
   */
  getStoredMovies(): Movie[] {
    try {
      const saved = localStorage.getItem('cineverse_master_catalog_v5');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= allMultilingualCatalog.length) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }

    this.saveMovies(allMultilingualCatalog);
    return allMultilingualCatalog;
  }

  saveMovies(movies: Movie[]): void {
    try {
      localStorage.setItem('cineverse_master_catalog_v5', JSON.stringify(movies));
    } catch {
      // ignore storage errors
    }
  }
}

export const movieApiService = new MovieApiService();
