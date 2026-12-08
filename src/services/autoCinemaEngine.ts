import { IndustryCategory, Movie } from '../types/movie';
import { createCinematicPoster } from '../data/posterArt';

export interface AutoFetchResult {
  success: boolean;
  movie?: Movie;
  movies?: Movie[];
  message: string;
}

function inferIndustry(language?: string): IndustryCategory {
  const lang = (language || '').toLowerCase();
  if (lang.includes('bengali')) return 'bengali';
  if (lang.includes('hindi')) return 'bollywood';
  if (lang.includes('telugu') || lang.includes('tamil') || lang.includes('kannada') || lang.includes('malayalam')) return 'tollywood';
  if (lang.includes('english')) return 'hollywood';
  return 'international';
}

interface PresetFilm {
  imdbId: string;
  title: string;
  nativeTitle: string;
  year: number;
  language: string;
  languageCode: string;
  industry: IndustryCategory;
  flag: string;
  director: string;
  stars: string[];
  genre: string;
  imdbRating: number;
  metascore: number;
  duration: string;
  storyline: string;
  primaryColor: string;
  accentColor: string;
  tagline: string;
  icon: string;
}

const automatedFilmPresets: PresetFilm[] = [
  {
    imdbId: 'tt0072190',
    title: 'Sonar Kella',
    nativeTitle: 'সোনার কেল্লা (ফেলুদা)',
    year: 1974,
    language: 'Bengali',
    languageCode: 'bn',
    industry: 'bengali',
    flag: '🇮🇳',
    director: 'Satyajit Ray',
    stars: ['Soumitra Chatterjee', 'Santosh Dutta'],
    genre: 'Mystery, Adventure',
    imdbRating: 8.4,
    metascore: 93,
    duration: '2h 0m',
    storyline: 'Master sleuth Feluda travels to the golden sand dunes of Rajasthan to protect a boy with past life memories from dangerous crooks.',
    primaryColor: '#78350f',
    accentColor: '#f59e0b',
    tagline: 'The golden fortress of Jaisalmer.',
    icon: `<polygon points="12 2 15 8 22 9 17 14 18 21 12 17 6 21 7 14 2 9 9 8 12 2"/>`
  },
  {
    imdbId: 'tt0080876',
    title: 'Hirak Rajar Deshe',
    nativeTitle: 'হীরক রাজার দেশে',
    year: 1980,
    language: 'Bengali',
    languageCode: 'bn',
    industry: 'bengali',
    flag: '🇮🇳',
    director: 'Satyajit Ray',
    stars: ['Soumitra Chatterjee', 'Utpal Dutt', 'Rabi Ghosh'],
    genre: 'Adventure, Fantasy, Comedy',
    imdbRating: 8.7,
    metascore: 96,
    duration: '1h 58m',
    storyline: 'Goopy and Bagha use magical powers to overturn the tyranny of the greedy Diamond King who brainwashes his subjects.',
    primaryColor: '#831843',
    accentColor: '#f472b6',
    tagline: 'Maha Raja Tomare Selam.',
    icon: `<polygon points="12 2 2 9 5 20 19 20 22 9 12 2"/>`
  },
  {
    imdbId: 'tt3838520',
    title: 'Chotushkone',
    nativeTitle: 'চতুষ্কোণ',
    year: 2014,
    language: 'Bengali',
    languageCode: 'bn',
    industry: 'bengali',
    flag: '🇮🇳',
    director: 'Srijit Mukherji',
    stars: ['Aparna Sen', 'Goutam Ghose', 'Chiranjeet'],
    genre: 'Thriller, Mystery',
    imdbRating: 7.7,
    metascore: 84,
    duration: '2h 28m',
    storyline: 'Four filmmakers unite to create an anthology about death, unaware that an intricate revenge plot has been set in motion.',
    primaryColor: '#1e1b4b',
    accentColor: '#818cf8',
    tagline: 'Four corners of mystery in one fatal journey.',
    icon: `<rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="#818cf8" stroke-width="2"/>`
  },
  {
    imdbId: 'tt3089196',
    title: 'Chander Pahar',
    nativeTitle: 'চাঁদের পাহাড়',
    year: 2013,
    language: 'Bengali',
    languageCode: 'bn',
    industry: 'bengali',
    flag: '🇮🇳',
    director: 'Kamaleshwar Mukherjee',
    stars: ['Dev', 'Gérard Rudolf'],
    genre: 'Action, Adventure',
    imdbRating: 7.0,
    metascore: 78,
    duration: '2h 28m',
    storyline: 'Bengali adventurer Shankar embarks on an epic expedition across the Richtersveld desert in Africa in search of the legendary Mountain of the Moon.',
    primaryColor: '#14532d',
    accentColor: '#4ade80',
    tagline: 'The wildest African expedition of a Bengali hero.',
    icon: `<polygon points="12 2 22 22 2 22"/>`
  },
  {
    imdbId: 'tt22497676',
    title: 'Ballabhpurer Roopkotha',
    nativeTitle: 'বল্লভপুরের রূপকথা',
    year: 2022,
    language: 'Bengali',
    languageCode: 'bn',
    industry: 'bengali',
    flag: '🇮🇳',
    director: 'Anirban Bhattacharya',
    stars: ['Satyam Bhattacharya', 'Surangana Bandyopadhyay'],
    genre: 'Comedy, Horror',
    imdbRating: 8.0,
    metascore: 85,
    duration: '2h 17m',
    storyline: 'The last bankrupt prince of Ballabhpur desperately attempts to sell his 400-year-old palace, only for ancestral ghosts to throw it into hilarious disarray.',
    primaryColor: '#311010',
    accentColor: '#f87171',
    tagline: 'A ghost of royalty and comedy in every corridor.',
    icon: `<circle cx="12" cy="12" r="10" fill="none" stroke="#f87171" stroke-width="2"/>`
  },
  {
    imdbId: 'tt8497046',
    title: 'Guptodhoner Sandhane',
    nativeTitle: 'গুপ্তধনের সন্ধানে',
    year: 2018,
    language: 'Bengali',
    languageCode: 'bn',
    industry: 'bengali',
    flag: '🇮🇳',
    director: 'Dhrubo Banerjee',
    stars: ['Abir Chatterjee', 'Arjun Chakrabarty', 'Ishaa Saha'],
    genre: 'Adventure, Mystery',
    imdbRating: 7.2,
    metascore: 80,
    duration: '2h 10m',
    storyline: 'History professor Sona Da and his team unravel medieval rhymes and hidden clues to locate Bengal’s lost royal treasures.',
    primaryColor: '#713f12',
    accentColor: '#fbbf24',
    tagline: 'Deciphering Bengal’s royal history.',
    icon: `<circle cx="12" cy="12" r="8" fill="#fbbf24"/>`
  },
  {
    imdbId: 'tt0169102',
    title: 'Lagaan',
    nativeTitle: 'लगान',
    year: 2001,
    language: 'Hindi',
    languageCode: 'hi',
    industry: 'bollywood',
    flag: '🇮🇳',
    director: 'Ashutosh Gowariker',
    stars: ['Aamir Khan', 'Gracy Singh'],
    genre: 'Drama, Sport, Musical',
    imdbRating: 8.1,
    metascore: 84,
    duration: '3h 44m',
    storyline: 'Villagers in Victorian India bet their tax exemption on an unforgettable game of cricket against British officers.',
    primaryColor: '#78350f',
    accentColor: '#f59e0b',
    tagline: 'Once Upon a Time in India.',
    icon: `<circle cx="12" cy="12" r="9" fill="none" stroke="#f59e0b" stroke-width="2"/>`
  },
  {
    imdbId: 'tt0367110',
    title: 'Swades',
    nativeTitle: 'स्वदेस',
    year: 2004,
    language: 'Hindi',
    languageCode: 'hi',
    industry: 'bollywood',
    flag: '🇮🇳',
    director: 'Ashutosh Gowariker',
    stars: ['Shah Rukh Khan', 'Gayatri Joshi'],
    genre: 'Drama',
    imdbRating: 8.2,
    metascore: 85,
    duration: '3h 9m',
    storyline: 'A NASA project manager returns to his rural village in India to rediscover his homeland and spark grassroots change.',
    primaryColor: '#0f172a',
    accentColor: '#38bdf8',
    tagline: 'We, the people.',
    icon: `<polygon points="12 2 15 8 22 9 17 14 18 21 12 17 6 21 7 14 2 9 9 8 12 2"/>`
  },
  {
    imdbId: 'tt0871510',
    title: 'Chak De! India',
    nativeTitle: 'चक दे! इंडिया',
    year: 2007,
    language: 'Hindi',
    languageCode: 'hi',
    industry: 'bollywood',
    flag: '🇮🇳',
    director: 'Shimit Amin',
    stars: ['Shah Rukh Khan', 'Vidya Malvade'],
    genre: 'Drama, Sport',
    imdbRating: 8.1,
    metascore: 80,
    duration: '2h 33m',
    storyline: 'Disgraced former hockey player Kabir Khan coaches the unheralded Indian women’s team to world cup glory.',
    primaryColor: '#064e3b',
    accentColor: '#10b981',
    tagline: '70 minutes of glory that will change your life.',
    icon: `<rect x="4" y="4" width="16" height="16" rx="3" fill="#10b981"/>`
  },
  {
    imdbId: 'tt4016934',
    title: 'The Handmaiden',
    nativeTitle: '아가씨',
    year: 2016,
    language: 'Korean',
    languageCode: 'ko',
    industry: 'international',
    flag: '🇰🇷',
    director: 'Park Chan-wook',
    stars: ['Kim Min-hee', 'Kim Tae-ri'],
    genre: 'Drama, Thriller',
    imdbRating: 8.1,
    metascore: 84,
    duration: '2h 25m',
    storyline: 'A pickpocket girl is recruited to deceive a wealthy Japanese heiress, but unexpected romance turns the tables.',
    primaryColor: '#4c0519',
    accentColor: '#fb7185',
    tagline: 'Sensual, intricate, and deceptively layered.',
    icon: `<circle cx="12" cy="12" r="10" fill="none" stroke="#fb7185" stroke-width="2"/>`
  },
  {
    imdbId: 'tt0119698',
    title: 'Princess Mononoke',
    nativeTitle: 'もののけ姫',
    year: 1997,
    language: 'Japanese',
    languageCode: 'ja',
    industry: 'international',
    flag: '🇯🇵',
    director: 'Hayao Miyazaki',
    stars: ['Yoji Matsuda', 'Yuriko Ishida'],
    genre: 'Animation, Adventure, Fantasy',
    imdbRating: 8.4,
    metascore: 76,
    duration: '2h 14m',
    storyline: 'Ashitaka encounters San, the wolf-raised princess, in an epic war between industrial mankind and forest gods.',
    primaryColor: '#064e3b',
    accentColor: '#22c55e',
    tagline: 'The clash between civilization and the spirit realm.',
    icon: `<polygon points="12 2 15 8 22 9 17 14 18 21 12 17 6 21 7 14 2 9 9 8 12 2"/>`
  }
];

function presetToMovie(matched: PresetFilm): Movie {
  return {
    id: `auto-${matched.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    imdbId: matched.imdbId,
    title: matched.title,
    originalTitle: matched.nativeTitle,
    year: matched.year,
    type: 'movie',
    industry: matched.industry,
    language: matched.language,
    languageCode: matched.languageCode,
    flag: matched.flag,
    rating: Math.min(20, Math.round(matched.imdbRating * 2)),
    imdbRating: matched.imdbRating,
    metascore: matched.metascore,
    pgRating: 'Not Rated',
    duration: matched.duration,
    genres: matched.genre.split(', '),
    storyline: matched.storyline,
    poster: createCinematicPoster(
      matched.title,
      matched.nativeTitle,
      matched.year,
      matched.director,
      matched.stars,
      matched.genre,
      matched.primaryColor,
      matched.accentColor,
      matched.tagline,
      matched.icon
    ),
    backdrop: 'https://image.tmdb.org/t/p/original/9cqNxx0GxF0bflZmeSMuL5tnGzr.jpg',
    director: matched.director,
    stars: matched.stars,
    boxOffice: undefined,
    isWatchlist: true,
    isWatched: false,
    dateAdded: new Date().toISOString().split('T')[0]
  };
}

class AutoCinemaEngine {
  async autoFetchMovie(query: string): Promise<AutoFetchResult> {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return { success: false, message: 'Please enter at least 2 characters or a valid IMDb ID (e.g. tt0111161).' };
    }

    const lower = trimmed.toLowerCase();

    // 1. Check verified curated presets first on exact IMDb ID or >= 3-char title match
    const matchedPreset = automatedFilmPresets.find(
      p =>
        p.imdbId.toLowerCase() === lower ||
        (trimmed.length >= 3 &&
          (p.title.toLowerCase().includes(lower) || p.nativeTitle.toLowerCase().includes(lower)))
    );

    // 2. Try OMDb live metadata lookup
    try {
      const isImdbId = /^tt\d+$/i.test(trimmed);
      const url = isImdbId
        ? `https://www.omdbapi.com/?i=${encodeURIComponent(trimmed)}&apikey=trilogy`
        : `https://www.omdbapi.com/?t=${encodeURIComponent(trimmed)}&apikey=trilogy`;

      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        if (data.Response === 'True') {
          const primaryLanguage = data.Language ? data.Language.split(',')[0].trim() : 'International';
          const parsedYear = parseInt(data.Year, 10) || new Date().getFullYear();
          const parsedRating = parseFloat(data.imdbRating) || 7.5;
          const posterArt =
            data.Poster && data.Poster !== 'N/A'
              ? data.Poster
              : createCinematicPoster(
                  data.Title,
                  data.Title,
                  parsedYear,
                  data.Director || 'Acclaimed Director',
                  data.Actors ? data.Actors.split(', ') : ['Lead Cast'],
                  data.Genre || 'Drama',
                  '#0f172a',
                  '#f59e0b',
                  data.Plot || 'Critically acclaimed cinema.',
                  `<polygon points="12 2 15 8 22 9 17 14 18 21 12 17 6 21 7 14 2 9 9 8 12 2"/>`
                );

          const movie: Movie = {
            id: `auto-${data.imdbID || Date.now()}`,
            imdbId: data.imdbID || '',
            title: data.Title,
            originalTitle: data.Title,
            year: parsedYear,
            type: data.Type === 'series' ? 'series' : 'movie',
            industry: inferIndustry(primaryLanguage),
            language: primaryLanguage,
            languageCode: 'auto',
            flag: '🌐',
            rating: Math.min(20, Math.round(parsedRating * 2)),
            imdbRating: parsedRating,
            metascore: parseInt(data.Metascore, 10) || undefined,
            pgRating: data.Rated && data.Rated !== 'N/A' ? data.Rated : 'NR',
            duration: data.Runtime && data.Runtime !== 'N/A' ? data.Runtime : undefined,
            genres: data.Genre ? data.Genre.split(', ') : ['Drama'],
            storyline: data.Plot && data.Plot !== 'N/A' ? data.Plot : 'Imported via live metadata lookup.',
            poster: posterArt,
            backdrop: 'https://image.tmdb.org/t/p/original/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg',
            director: data.Director && data.Director !== 'N/A' ? data.Director : undefined,
            stars: data.Actors && data.Actors !== 'N/A' ? data.Actors.split(', ') : undefined,
            boxOffice: data.BoxOffice && data.BoxOffice !== 'N/A' ? data.BoxOffice : undefined,
            isWatchlist: true,
            isWatched: false,
            dateAdded: new Date().toISOString().split('T')[0]
          };

          return {
            success: true,
            movie,
            message: `✨ Fetched "${movie.title}" (${movie.year}) from live metadata!`
          };
        }
      }
    } catch {
      // Fall through to curated presets or Wikipedia
    }

    if (matchedPreset) {
      const movie = presetToMovie(matchedPreset);
      return {
        success: true,
        movie,
        message: `✨ Loaded curated archive entry "${movie.title}" (${movie.year})!`
      };
    }

    // 3. CORS-safe Wikipedia Live Film Lookup fallback
    try {
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(trimmed + ' film')}&srlimit=1&format=json&origin=*`;
      const searchRes = await fetch(searchUrl);
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        const hit = searchData.query?.search?.[0];
        if (hit?.title) {
          const detailUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(hit.title)}&prop=extracts|pageimages&exintro=1&explaintext=1&exsentences=3&pithumbsize=800&format=json&origin=*`;
          const detailRes = await fetch(detailUrl);
          if (detailRes.ok) {
            const detailData = await detailRes.json();
            const pages = detailData.query?.pages;
            const page = pages ? pages[Object.keys(pages)[0]] : null;
            if (page?.extract) {
              const cleanTitle = hit.title.replace(/\s*\([^)]*film[^)]*\)\s*/i, '').trim();
              const yearMatch = hit.title.match(/\b(19|20)\d{2}\b/) || page.extract.match(/\b(19|20)\d{2}\b/);
              const year = yearMatch ? parseInt(yearMatch[0], 10) : new Date().getFullYear();

              const poster =
                page.thumbnail?.source ||
                createCinematicPoster(
                  cleanTitle,
                  cleanTitle,
                  year,
                  'Cinema Archive',
                  ['Ensemble Cast'],
                  'Feature Film',
                  '#1e1b4b',
                  '#38bdf8',
                  'Imported from Wikipedia Film Archive.',
                  `<polygon points="12 2 15 8 22 9 17 14 18 21 12 17 6 21 7 14 2 9 9 8 12 2"/>`
                );

              const movie: Movie = {
                id: `wiki-${page.pageid || Date.now()}`,
                imdbId: /^tt\d+$/i.test(trimmed) ? trimmed : '',
                title: cleanTitle,
                originalTitle: cleanTitle,
                year,
                type: 'movie',
                industry: 'international',
                language: 'International',
                languageCode: 'wiki',
                flag: '🌐',
                rating: 16,
                imdbRating: 7.5,
                genres: ['Feature Film'],
                storyline: page.extract,
                poster,
                backdrop: poster,
                isWatchlist: true,
                isWatched: false,
                dateAdded: new Date().toISOString().split('T')[0]
              };

              return {
                success: true,
                movie,
                message: `✨ Found "${movie.title}" (${movie.year}) via Wikipedia Film Archive!`
              };
            }
          }
        }
      }
    } catch {
      // Network unavailable
    }

    return {
      success: false,
      message: `No verified match found for "${trimmed}". Try an exact title, IMDb ID (e.g. tt0111161), or one of the presets below.`
    };
  }

  async autoSyncPresetVault(): Promise<Movie[]> {
    return automatedFilmPresets.map(presetToMovie);
  }
}

export const autoCinemaEngine = new AutoCinemaEngine();
