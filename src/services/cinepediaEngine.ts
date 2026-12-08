import { CinePediaBadge, CinePediaMessage, Franchise, Movie } from '../types/movie';
import { allMultilingualCatalog } from '../data/allMovies';
import { initialFranchises } from '../data/moviesData';

const CINEPEDIA_SYSTEM_PROMPT = `
You are CinePedia AI, the cinema fact-checker and film encyclopedia of the CineVerse platform.
Your domain is cinema, films, filmmakers, MCU, DC Universe, Hollywood, Bollywood, Tollywood, Bengali cinema, and international cinema.

ALWAYS structure your response cleanly for fast reading:
1. Start the very first line with ONE verdict tag:
   [VERIFIED TRUE] | [BUSTED MYTH] | [CANON CONFIRMED] | [BEHIND THE SCENES] | [BOX OFFICE FACT]
   followed immediately on the same line by a concise 1-sentence direct answer.
2. Add a blank line, then:
   ### Key Facts
   - **Label:** Concise fact (3-5 bullet points max)
3. Add a blank line, then:
   ### Context & Trivia
   1-2 short, clear paragraphs explaining the background, canon, or technical filmmaking details.

Keep facts accurate, never fabricate box office numbers, and stay concise and easy to scan.
`;

let msgSeq = 0;
export function createCinePediaId(prefix: string = 'cp'): string {
  msgSeq += 1;
  return `${prefix}_${Date.now()}_${msgSeq}`;
}

interface CuratedEntry {
  keywords: string[];
  badge: CinePediaBadge;
  summary: string;
  content: string;
  relatedMovieId?: string;
}

const CURATED_FACT_CHECKS: CuratedEntry[] = [
  {
    keywords: ['doctor doom', 'doomsday', 'robert downey', 'rdj'],
    badge: 'CANON CONFIRMED',
    summary: 'Robert Downey Jr. is officially cast as Victor von Doom (Doctor Doom) for Avengers: Doomsday and Avengers: Secret Wars.',
    relatedMovieId: 'mcu-avengers-doomsday',
    content: `### Key Facts
- **Character:** Victor von Doom / Doctor Doom
- **Directors:** Anthony & Joe Russo (returning to the MCU)
- **Films:** *Avengers: Doomsday* and *Avengers: Secret Wars*
- **Announcement:** Revealed live on stage at Marvel Studios' San Diego Comic-Con Hall H panel (July 2024)

### Context & Trivia
Marvel Studios brought back the Russo brothers alongside Robert Downey Jr. in a new role as Doctor Doom to anchor the conclusion of the Multiverse Saga. Unlike his earlier portrayal of Tony Stark, Downey is playing Victor von Doom.`
  },
  {
    keywords: ['sonar kella', 'feluda', 'satyajit ray'],
    badge: 'VERIFIED TRUE',
    summary: 'Satyajit Ray wrote, directed, and composed the iconic score for Sonar Kella (1974), even performing keyboard parts himself.',
    relatedMovieId: 'bengali-sonar-kella',
    content: `### Key Facts
- **Film:** *Sonar Kella* (*The Golden Fortress*, 1974)
- **Creator & Composer:** Satyajit Ray (story, screenplay, direction, and music)
- **Lead Cast:** Soumitra Chatterjee (Feluda), Santosh Dutta (Jatayu), Siddhartha Chatterjee (Topshe)
- **Awards:** Won multiple Indian National Film Awards, including Best Direction and Best Screenplay

### Context & Trivia
Beginning in the 1960s, Satyajit Ray composed the music for his own films to ensure total tonal unity. For *Sonar Kella*, his blend of santoor, sitar, and synthesizer created the enduring musical signature of Feluda.`
  },
  {
    keywords: ['rrr', 'naatu naatu', 'rajamouli', 'oscar'],
    badge: 'BOX OFFICE FACT',
    summary: 'S.S. Rajamouli’s RRR (2022) won the Academy Award and Golden Globe for "Naatu Naatu" and grossed over $160M+ worldwide.',
    relatedMovieId: 'tollywood-rrr',
    content: `### Key Facts
- **Historic Win:** *"Naatu Naatu"* became the first song from an Indian film production to win the Oscar for Best Original Song (95th Academy Awards)
- **Music & Lyrics:** Composed by M.M. Keeravani with lyrics by Chandrabose
- **Lead Stars:** Ram Charan (Alluri Sitarama Raju) and Jr. NTR (Komaram Bheem)
- **Global Box Office:** Over \$160M+ theatrical gross worldwide

### Context & Trivia
The *"Naatu Naatu"* sequence was filmed on location outside the Mariinskyi Palace in Kyiv, Ukraine, and required weeks of synchronized rehearsal by Ram Charan and Jr. NTR.`
  },
  {
    keywords: ['inception', 'spinning top', 'totem', 'cobb'],
    badge: 'BEHIND THE SCENES',
    summary: 'Christopher Nolan intentionally left the spinning top ambiguous because Cobb walking away shows he no longer cares whether he is dreaming.',
    relatedMovieId: 'hollywood-inception',
    content: `### Key Facts
- **Director:** Christopher Nolan (*Inception*, 2010)
- **Ending Meaning:** Cobb turns away from the top to greet his children, choosing emotional presence over testing reality
- **Michael Caine’s Clue:** Caine stated Nolan told him that every scene featuring Professor Miles takes place in reality
- **Academy Awards:** Won 4 Oscars (Cinematography, Sound Editing, Sound Mixing, Visual Effects)

### Context & Trivia
Eagle-eyed fans also note that Mal’s spinning top wasn’t even Cobb’s original totem—his wedding ring appears on his finger in dream scenes and is absent in waking scenes.`
  },
  {
    keywords: ['heath ledger', 'joker', 'hospital explosion', 'the dark knight'],
    badge: 'BEHIND THE SCENES',
    summary: 'Heath Ledger won a posthumous Best Supporting Actor Oscar for The Dark Knight (2008), and stayed in character during the practical hospital demolition.',
    relatedMovieId: 'dc-the-dark-knight',
    content: `### Key Facts
- **Historic Oscar:** First acting Academy Award ever won for a comic-book superhero film
- **Practical Stunt:** The Gotham General Hospital explosion used real pyrotechnics in an abandoned Brach’s Candy factory in Chicago
- **Safety Timing:** The pause before the main blast was built into the detonation sequence so Ledger could clear the blast radius safely; he stayed in character fiddling with the detonator

### Context & Trivia
*The Dark Knight* was also the first major feature film to shoot key sequences using 15/70mm IMAX cameras, prompting the Academy to later expand the Best Picture nominee pool from 5 to 10.`
  },
  {
    keywords: ['luke, i am your father', 'darth vader', 'empire strikes back'],
    badge: 'BUSTED MYTH',
    summary: 'Darth Vader never says "Luke, I am your father"—the actual line in The Empire Strikes Back (1980) is "No, I am your father."',
    content: `### Key Facts
- **Misquoted Line:** *"Luke, I am your father."*
- **Actual Dialogue:** *"No, I am your father."* (spoken in response to Luke accusing Vader of killing his father)
- **Film:** *Star Wars: Episode V – The Empire Strikes Back* (1980)

### Context & Trivia
This is one of cinema’s most famous Mandela-effect misquotes. People often add *"Luke"* out of context so listeners immediately recognize the reference.`
  },
  {
    keywords: ['interstellar', 'black hole', 'gargantua', 'kip thorne'],
    badge: 'BEHIND THE SCENES',
    summary: 'Interstellar’s black hole Gargantua was rendered using real general-relativity equations supplied by Nobel laureate physicist Kip Thorne.',
    relatedMovieId: 'hollywood-interstellar',
    content: `### Key Facts
- **Scientific Advisor:** Theoretical physicist Kip Thorne (2017 Nobel Prize in Physics)
- **Visual Breakthrough:** Double Negative wrote new ray-tracing software solving Thorne’s gravitational lensing equations
- **Academic Impact:** The rendering pipeline produced data used in peer-reviewed astrophysics papers

### Context & Trivia
Director Christopher Nolan initially worried audiences wouldn’t understand the warped asymmetric accretion disk, yet stuck to the physics—resulting in one of cinema’s most scientifically accurate depictions of a spinning black hole.`
  },
  {
    keywords: ['parasite', 'bong joon-ho', 'best picture'],
    badge: 'BOX OFFICE FACT',
    summary: 'Bong Joon-ho’s Parasite (2019) became the first non-English-language film to win the Academy Award for Best Picture.',
    relatedMovieId: 'intl-parasite',
    content: `### Key Facts
- **Oscars Won:** 4 Academy Awards (Best Picture, Best Director, Best Original Screenplay, Best International Feature)
- **Cannes:** Unanimously won the Palme d’Or at the 2019 Cannes Film Festival
- **Box Office:** Grossed \$263.1M worldwide on a ~\$11.4M production budget

### Context & Trivia
The wealthy Park family’s modernist house did not exist in real life—production designer Lee Ha-jun constructed the entire ground floor and garden from scratch on an open lot to give Bong exact sun-angle and blocking control.`
  },
  {
    keywords: ['oppenheimer', 'cgi', 'trinity test', 'imax'],
    badge: 'BEHIND THE SCENES',
    summary: 'Christopher Nolan’s Oppenheimer (2023) used zero CGI shots for the Trinity nuclear test, relying instead on practical miniature explosions and custom 65mm B&W IMAX film.',
    relatedMovieId: 'hollywood-oppenheimer',
    content: `### Key Facts
- **No CGI:** Visual effects supervisor Andrew Jackson used real fuel explosions, magnesium flares, and high-speed macro photography
- **Film Stock:** Kodak created the first-ever 65mm black-and-white IMAX film stock specifically for the project
- **Awards:** Won 7 Academy Awards, including Best Picture, Best Director, Best Actor (Cillian Murphy), and Best Supporting Actor (Robert Downey Jr.)

### Context & Trivia
The IMAX 70mm print of *Oppenheimer* weighed roughly 600 pounds and spanned 11 miles of physical celluloid film.`
  },
  {
    keywords: ['pather panchali', 'apu trilogy', 'train scene'],
    badge: 'VERIFIED TRUE',
    summary: 'Satyajit Ray funded Pather Panchali (1955) in part by pawning his wife’s jewelry and selling his LP record collection before the West Bengal government stepped in.',
    relatedMovieId: 'bengali-pather-panchali',
    content: `### Key Facts
- **Release Year:** 1955 (won *Best Human Document* at the 1956 Cannes Film Festival)
- **Cinematography:** Shot by Subrata Mitra, who had never operated a movie camera before *Pather Panchali*
- **Music:** Original sitar score composed and recorded by Pandit Ravi Shankar in a single night session

### Context & Trivia
Production stalled for over a year when funds ran dry until Chief Minister Dr. Bidhan Chandra Roy arranged state funding under a rural road-improvement documentary budget line.`
  },
  {
    keywords: ['endgame', 'portals', 'box office', 'avatar'],
    badge: 'BOX OFFICE FACT',
    summary: 'Avengers: Endgame (2019) shattered opening-weekend records with a $1.22B global debut and earned $2.799B worldwide.',
    relatedMovieId: 'mcu-avengers-endgame',
    content: `### Key Facts
- **Opening Weekend:** \$357.1M domestic / \$1.22B worldwide (highest opening weekend in history)
- **Lifetime Gross:** \$2.799B globally
- **Directors:** Anthony & Joe Russo, shot back-to-back with *Infinity War*

### Context & Trivia
Alan Silvestri’s *"Portals"* cue was specifically orchestrated to build from a solitary French horn into a full brass fanfare as heroes emerge across Doctor Strange’s sling-ring portals.`
  },
  {
    keywords: ['spirited away', 'miyazaki', 'ghibli', 'chihiro'],
    badge: 'VERIFIED TRUE',
    summary: 'Hayao Miyazaki’s Spirited Away (2001) remains the only hand-drawn non-English animated feature to win the Academy Award for Best Animated Feature.',
    relatedMovieId: 'intl-spirited-away',
    content: `### Key Facts
- **Studio:** Studio Ghibli (2001)
- **Major Awards:** Academy Award for Best Animated Feature & Berlin Film Festival Golden Bear
- **Production Style:** Created without a finished screenplay—Miyazaki drew storyboards as production progressed

### Context & Trivia
Miyazaki based the heroine Chihiro on the 10-year-old daughter of a close friend, wanting to give ordinary girls a hero who overcomes fear through resilience rather than superpowers.`
  }
];

const GROQ_PREFERRED_MODELS = [
  'openai/gpt-oss-120b',
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-20b'
];

class CinePediaService {
  private groqKeyStorage = 'cineverse_groq_api_key';

  public getApiKey(): string {
    const fromStorage = localStorage.getItem(this.groqKeyStorage);
    if (fromStorage) return fromStorage;

    return this.getDefaultApiKey();
  }

  public setApiKey(key: string): void {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(this.groqKeyStorage, trimmed);
    } else {
      localStorage.removeItem(this.groqKeyStorage);
    }
  }

  public getDefaultApiKey(): string {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    return env?.VITE_GROQ_API_KEY || '';
  }

  /**
   * Ask CinePedia Fact-Checking AI with multi-tier fallback:
   * 1. Groq Llama 3.3 (default API key or user-configured key)
   * 2. Curated Cinema Fact-Check KB + Dynamic Catalog & Franchise Engine
   * 3. Live Wikipedia Film Summary Lookup (CORS-safe)
   * 4. Honest "Needs Live AI" response (never fakes VERIFIED TRUE)
   */
  public async ask(
    query: string,
    conversationHistory: CinePediaMessage[] = [],
    catalogMovies: Movie[] = allMultilingualCatalog,
    catalogFranchises: Franchise[] = initialFranchises
  ): Promise<CinePediaMessage> {
    const groqKey = this.getApiKey();
    let apiErrorNote: string | null = null;

    // Prior turns excluding the just-appended user message
    const priorHistory = (
      conversationHistory.length > 0 && conversationHistory[conversationHistory.length - 1].content === query
        ? conversationHistory.slice(0, -1)
        : conversationHistory
    )
      .filter(m => m.content || m.summary)
      .slice(-8);

    // 1. Groq API with automatic model fallback
    if (groqKey) {
      const groqMessages = [
        { role: 'system', content: CINEPEDIA_SYSTEM_PROMPT },
        ...priorHistory.map(m => ({
          role: m.role,
          content: [m.summary, m.content].filter(Boolean).join('\n')
        })),
        { role: 'user', content: query }
      ];

      for (const modelId of GROQ_PREFERRED_MODELS) {
        try {
          const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${groqKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              model: modelId,
              messages: groqMessages,
              temperature: 0.35
            })
          });

          if (response.ok) {
            const data = await response.json();
            const answer = data.choices?.[0]?.message?.content;
            if (answer) {
              return this.formatAIResponse(answer, `Groq AI (${modelId.split('/').pop()})`, catalogMovies, query);
            }
          } else {
            let errDetail = `HTTP ${response.status}`;
            try {
              const errJson = await response.json();
              if (errJson?.error?.message) {
                errDetail = `${errDetail}: ${errJson.error.message}`;
              }
            } catch {
              // ignore non-JSON error body
            }
            apiErrorNote = `Groq API error (${errDetail}).`;
            // Retry next model only if model not found / unavailable (404 / 400)
            if (response.status !== 404 && response.status !== 400) {
              break;
            }
          }
        } catch (err) {
          console.warn(`Groq API call error (${modelId}), trying fallback`, err);
          apiErrorNote = 'Groq API unreachable; used local cinema archive.';
          break;
        }
      }
    }

    // 3. Curated Cinema Fact-Check Knowledge Base
    const curated = this.matchCuratedFact(query);
    if (curated) {
      return {
        id: createCinePediaId('cp'),
        role: 'assistant',
        badge: curated.badge,
        summary: curated.summary,
        content: apiErrorNote
          ? `${curated.content}\n\n> *Note: ${apiErrorNote}*`
          : curated.content,
        sourceLabel: 'CinePedia Lore Vault',
        relatedMovieId: curated.relatedMovieId,
        timestamp: 'Just now'
      };
    }

    // 4. Dynamic Local Catalog & Franchise Resolver
    const catalogMatch = this.matchCatalogFact(query, catalogMovies, catalogFranchises);
    if (catalogMatch) {
      if (apiErrorNote) {
        catalogMatch.content += `\n\n> *Note: ${apiErrorNote}*`;
      }
      return catalogMatch;
    }

    // 5. Live Wikipedia Film Lookup (CORS-safe, no API key needed)
    const wikiMatch = await this.fetchWikipediaFact(query);
    if (wikiMatch) {
      if (apiErrorNote) {
        wikiMatch.content += `\n\n> *Note: ${apiErrorNote}*`;
      }
      return wikiMatch;
    }

    // 6. Honest Fallback (never claims VERIFIED TRUE on unknown topics)
    return {
      id: createCinePediaId('cp'),
      role: 'assistant',
      badge: 'NEEDS LIVE AI',
      summary: apiErrorNote
        ? apiErrorNote
        : `No verified entry matched "${query}" in CineVerse’s offline catalog or Wikipedia.`,
      content: `### What Was Checked
- **Curated Fact-Check Vault:** Checked canon timelines, box office milestones, and myth-busters
- **CineVerse Catalog:** Searched ${catalogMovies.length} titles, directors, cast, and ${catalogFranchises.length} franchises
- **Live Reference:** Attempted open film summary lookup

### How to Unlock Full Generative Fact-Checking
- Click the **Key icon** in the top-right header of CinePedia
- Verify or update your **Groq API key** to verify any rumor, obscure trivia, or multi-film comparison live`,
      sourceLabel: 'Offline Engine',
      timestamp: 'Just now'
    };
  }

  private matchCuratedFact(query: string): CuratedEntry | null {
    const lower = query.toLowerCase();
    let bestEntry: CuratedEntry | null = null;
    let bestScore = 0;

    for (const entry of CURATED_FACT_CHECKS) {
      let score = 0;
      for (const kw of entry.keywords) {
        if (lower.includes(kw)) {
          score += kw.length;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestEntry = entry;
      }
    }
    return bestScore > 0 ? bestEntry : null;
  }

  private matchCatalogFact(
    query: string,
    movies: Movie[],
    franchises: Franchise[]
  ): CinePediaMessage | null {
    const lower = query.toLowerCase();
    const tokens = lower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(t => t.length >= 3);

    // Check Franchise match first if user asks about a saga/phase/franchise
    const matchedFranchise = franchises.find(f =>
      lower.includes(f.title.toLowerCase()) ||
      lower.includes(f.id.replace(/-/g, ' ')) ||
      (lower.includes('mcu') && f.id === 'marvel-mcu-saga') ||
      (lower.includes('apu') && f.id === 'apu-trilogy')
    );

    // Match individual movie by title, originalTitle, or IMDb ID
    const matchedMovie = movies.find(m => {
      if (m.imdbId && lower.includes(m.imdbId.toLowerCase())) return true;
      const titleLower = m.title.toLowerCase();
      if (lower.includes(titleLower)) return true;
      if (m.originalTitle && lower.includes(m.originalTitle.toLowerCase())) return true;
      return false;
    });

    if (matchedMovie) {
      const providers = matchedMovie.streamingProviders?.length
        ? matchedMovie.streamingProviders.map(p => `${p.name} (${p.type}${p.price ? ` ${p.price}` : ''})`).join(', ')
        : 'Check regional streaming listings';

      const timelineLine = matchedMovie.phaseOrUniverse
        ? `\n- **Timeline / Phase:** ${matchedMovie.phaseOrUniverse}${
            matchedMovie.releaseOrderIndex ? ` (Release #${matchedMovie.releaseOrderIndex}` : ''
          }${matchedMovie.chronologicalOrderIndex ? `, Story #${matchedMovie.chronologicalOrderIndex})` : matchedMovie.releaseOrderIndex ? ')' : ''}`
        : '';

      return {
        id: createCinePediaId('cp'),
        role: 'assistant',
        badge: 'CATALOG FACT',
        summary: `${matchedMovie.title} (${matchedMovie.year}) — Directed by ${matchedMovie.director || 'Acclaimed Director'}, IMDb ${matchedMovie.imdbRating}/10.`,
        content: `### Quick Specs
- **Title:** ${matchedMovie.title}${matchedMovie.originalTitle && matchedMovie.originalTitle !== matchedMovie.title ? ` (*${matchedMovie.originalTitle}*)` : ''}
- **Release & Runtime:** ${matchedMovie.year} • ${matchedMovie.duration || 'Feature Length'} • ${matchedMovie.pgRating || 'Rated'}
- **Director:** ${matchedMovie.director || 'N/A'}
- **Lead Cast:** ${matchedMovie.stars?.join(', ') || 'N/A'}
- **Genres:** ${matchedMovie.genres.join(', ')}
- **Ratings & Box Office:** IMDb ${matchedMovie.imdbRating}/10${matchedMovie.metascore ? ` • Metascore ${matchedMovie.metascore}` : ''}${matchedMovie.boxOffice ? ` • ${matchedMovie.boxOffice}` : ''}${timelineLine}
- **Where to Watch:** ${providers}

### Storyline
${matchedMovie.storyline}`,
        sourceLabel: 'CineVerse Registry',
        relatedMovieId: matchedMovie.id,
        timestamp: 'Just now'
      };
    }

    // Match director / actor filmography in catalog
    if (tokens.length > 0) {
      const directorMatches = movies.filter(m =>
        m.director && tokens.some(t => m.director!.toLowerCase().includes(t) && t.length >= 4)
      );
      if (directorMatches.length > 0 && directorMatches.length <= 10) {
        const directorName = directorMatches[0].director;
        const listLines = directorMatches
          .map(m => `- **${m.title}** (${m.year}) — IMDb ${m.imdbRating}/10 • ${m.genres.slice(0, 2).join(', ')}`)
          .join('\n');

        return {
          id: createCinePediaId('cp'),
          role: 'assistant',
          badge: 'CATALOG FACT',
          summary: `Found ${directorMatches.length} ${directorMatches.length === 1 ? 'film' : 'films'} by ${directorName} in the CineVerse registry.`,
          content: `### Films in CineVerse Registry\n${listLines}`,
          sourceLabel: 'CineVerse Registry',
          relatedMovieId: directorMatches[0].id,
          timestamp: 'Just now'
        };
      }
    }

    if (matchedFranchise) {
      const sagaMovies = movies.filter(
        m => matchedFranchise.movieIds.includes(m.id) || m.franchiseId === matchedFranchise.id
      );
      const listLines = sagaMovies
        .map((m, i) => `${i + 1}. **${m.title}** (${m.year}) — ${m.phaseOrUniverse || m.language} • IMDb ${m.imdbRating}`)
        .join('\n');

      return {
        id: createCinePediaId('cp'),
        role: 'assistant',
        badge: 'CANON CONFIRMED',
        summary: `${matchedFranchise.title} includes ${sagaMovies.length} tracked entries in CineVerse.`,
        content: `### Saga Overview\n${matchedFranchise.description}\n\n### Tracked Titles\n${listLines || 'No titles linked yet.'}`,
        sourceLabel: 'CineVerse Registry',
        relatedMovieId: sagaMovies[0]?.id,
        timestamp: 'Just now'
      };
    }

    return null;
  }

  private async fetchWikipediaFact(query: string): Promise<CinePediaMessage | null> {
    try {
      const cleaned = query
        .replace(/^(who|what|when|where|did|is|are|was|were|tell me about|explain)\s+/i, '')
        .replace(/\?+$/, '')
        .trim();
      if (cleaned.length < 3) return null;

      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleaned + ' film')}&srlimit=1&format=json&origin=*`;
      const searchRes = await fetch(searchUrl);
      if (!searchRes.ok) return null;
      const searchData = await searchRes.json();
      const hit = searchData.query?.search?.[0];
      if (!hit?.title) return null;

      const extractUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(hit.title)}&prop=extracts&exintro=1&explaintext=1&exsentences=4&format=json&origin=*`;
      const extractRes = await fetch(extractUrl);
      if (!extractRes.ok) return null;
      const extractData = await extractRes.json();
      const pages = extractData.query?.pages;
      if (!pages) return null;

      const page = pages[Object.keys(pages)[0]];
      const extract = (page?.extract || '').trim();
      if (!extract || extract.length < 40) return null;

      const firstSentence = extract.split(/(?<=[.!?])\s+/)[0] || extract;
      return {
        id: createCinePediaId('cp'),
        role: 'assistant',
        badge: 'VERIFIED TRUE',
        summary: firstSentence,
        content: `### Reference Summary (*${hit.title}*)\n${extract}`,
        sourceLabel: 'Wikipedia Live Archive',
        timestamp: 'Just now'
      };
    } catch {
      return null;
    }
  }

  private formatAIResponse(
    rawText: string,
    sourceLabel: string,
    catalogMovies: Movie[],
    query: string
  ): CinePediaMessage {
    let badge: CinePediaBadge = 'VERIFIED TRUE';
    if (rawText.includes('[BUSTED MYTH]')) badge = 'BUSTED MYTH';
    else if (rawText.includes('[CANON CONFIRMED]')) badge = 'CANON CONFIRMED';
    else if (rawText.includes('[BEHIND THE SCENES]')) badge = 'BEHIND THE SCENES';
    else if (rawText.includes('[BOX OFFICE FACT]')) badge = 'BOX OFFICE FACT';

    // Strip leading bracket verdict tag from body so it isn't repeated alongside the badge pill
    const stripped = rawText
      .replace(/^\s*\[(VERIFIED TRUE|BUSTED MYTH|CANON CONFIRMED|BEHIND THE SCENES|BOX OFFICE FACT)\]\s*:?\s*/i, '')
      .trim();

    const lines = stripped.split('\n');
    const firstNonEmptyIdx = lines.findIndex(l => l.trim().length > 0);
    let summary: string | undefined;
    let body = stripped;

    if (firstNonEmptyIdx !== -1 && !lines[firstNonEmptyIdx].trim().startsWith('#') && !lines[firstNonEmptyIdx].trim().startsWith('-')) {
      summary = lines[firstNonEmptyIdx].replace(/\*\*|\*/g, '').trim();
      body = lines.slice(firstNonEmptyIdx + 1).join('\n').trim();
    }

    const qLower = query.toLowerCase();
    const related = catalogMovies.find(m => qLower.includes(m.title.toLowerCase()));

    return {
      id: createCinePediaId('cp'),
      role: 'assistant',
      badge,
      summary,
      content: body,
      sourceLabel,
      relatedMovieId: related?.id,
      timestamp: 'Just now'
    };
  }
}

export const cinepediaService = new CinePediaService();
