import { formatCompactCurrency, formatDate } from "@/shared/utils/stringUtils";
import { CastMember, CrewMember, MovieDetails, MovieSummary, VideoList } from "../(types)/movies";
import {
  AggregateCastMember, AggregateRole, Creator, EpisodeSummary, Season, TvShowDetails, TvShowSummary,
} from "../(types)/tv-shows";
import { screenlogRoutes } from "./routes";

export interface DetailStat {
  label: string;
  value: string;
  sub?: string;
}

export interface KeyCrewMember {
  id: number;
  name: string;
  profile_path: string | null;
  roles: string[];
}

export interface MediaCardData {
  id: number;
  title: string;
  posterPath: string | null;
  releaseDate: string;
  vote: number;
  voteCount: number;
  overview: string;
  genreIds: number[];
  href: string;
  posterLabel?: string;
  caption?: string;
}

const CERTIFICATION_REGION = "US";
export const SPECIALS_SEASON = 0;
// TMDB numbers a show's regular cast from 0 and its guest stars from 500 up
const AGGREGATE_GUEST_ORDER = 500;
const KEY_CREW_LIMIT = 6;
export const KEY_JOBS = [
  "Director",
  "Screenplay",
  "Writer",
  "Original Music Composer",
  "Director of Photography",
  "Producer",
];

export const buildStat = (label: string, value: string | null | undefined, sub?: string): DetailStat | null =>
  value ? { label, value, sub } : null;

export const isStat = (stat: DetailStat | null): stat is DetailStat => stat !== null;

const getLanguageName = (code: string) => {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(["en"], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
};

const formatEpisode = ({ season_number, episode_number }: EpisodeSummary) =>
  `S${season_number} · E${episode_number}`;

const getEpisodeStat = ({ next_episode_to_air, last_episode_to_air }: TvShowDetails) => {
  if (next_episode_to_air) {
    return buildStat("Next episode", formatDate(next_episode_to_air.air_date, "long"), formatEpisode(next_episode_to_air));
  }
  if (last_episode_to_air) {
    return buildStat("Last aired", formatDate(last_episode_to_air.air_date, "long"), formatEpisode(last_episode_to_air));
  }
  return null;
};

const getMovieStats = (movie: MovieDetails): DetailStat[] => [
  buildStat("Release date", formatDate(movie.release_date, "long")),
  buildStat("Original language", getLanguageName(movie.original_language)),
  buildStat("Budget", movie.budget ? formatCompactCurrency(movie.budget) : null),
  buildStat("Revenue", movie.revenue ? formatCompactCurrency(movie.revenue) : null, "worldwide"),
].filter(isStat);

const getTvShowStats = (tvShow: TvShowDetails): DetailStat[] => [
  buildStat("First aired", formatDate(tvShow.first_air_date, "long")),
  buildStat("Network", tvShow.networks[0]?.name),
  getEpisodeStat(tvShow),
  buildStat("Original language", getLanguageName(tvShow.original_language)),
].filter(isStat);

const getMovieCertification = (movie: MovieDetails) =>
  movie.release_dates?.results
    .find(({ iso_3166_1 }) => iso_3166_1 === CERTIFICATION_REGION)
    ?.release_dates.find(({ certification }) => certification)
    ?.certification;

const getTvShowCertification = (tvShow: TvShowDetails) =>
  tvShow.content_ratings?.results
    .find(({ iso_3166_1 }) => iso_3166_1 === CERTIFICATION_REGION)
    ?.rating;

const toKeyCrewEntries = (crew: CrewMember[], creators: Creator[]) => [
  ...creators.map((creator) => ({ ...creator, job: "Creator" })),
  ...crew
    .filter(({ job }) => KEY_JOBS.includes(job))
    .sort((a, b) => KEY_JOBS.indexOf(a.job) - KEY_JOBS.indexOf(b.job)),
];

// The same person often holds several key jobs (e.g. Director and Screenplay), so they're merged into one entry
const getKeyCrew = (crew: CrewMember[], creators: Creator[] = []): KeyCrewMember[] => {
  const people = new Map<number, KeyCrewMember>();

  toKeyCrewEntries(crew, creators).forEach(({ id, name, profile_path, job }) => {
    const person = people.get(id);
    if (!person) {
      people.set(id, { id, name, profile_path, roles: [job] });
      return;
    }
    if (!person.roles.includes(job)) person.roles.push(job);
  });

  return [...people.values()].slice(0, KEY_CREW_LIMIT);
};

const getMainCharacter = (roles: AggregateRole[]) =>
  [...roles].sort((a, b) => b.episode_count - a.episode_count)[0]?.character ?? "";

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

const isRegular = ({ order }: AggregateCastMember) => order < AGGREGATE_GUEST_ORDER;

const byEpisodeCount = (a: AggregateCastMember, b: AggregateCastMember) =>
  b.total_episode_count - a.total_episode_count || byOrder(a, b);

// TMDB orders guests by first appearance, which would fill the list with one-episode guests from season 1,
// and pure episode count ranks long-running extras (e.g. House's nurse) above the main cast
const sortTvShowCast = (cast: AggregateCastMember[]) => [
  ...cast.filter(isRegular).sort(byEpisodeCount),
  ...cast.filter((member) => !isRegular(member)).sort(byEpisodeCount),
];

// TV `credits` only covers the latest season, so the cast comes from the aggregate over every season
const getTvShowCast = (cast: AggregateCastMember[]): CastMember[] =>
  sortTvShowCast(cast).map(({ roles, ...member }) => ({ ...member, character: getMainCharacter(roles) }));

// TMDB lists Specials first and includes announced seasons with no episodes yet
const getSelectableSeasons = (seasons: Season[] = []) => {
  const withEpisodes = seasons.filter(({ episode_count }) => episode_count > 0);
  return [
    ...withEpisodes.filter(({ season_number }) => season_number !== SPECIALS_SEASON),
    ...withEpisodes.filter(({ season_number }) => season_number === SPECIALS_SEASON),
  ];
};

export const toMovieCard =(movie: MovieSummary): MediaCardData => ({
  id: movie.id,
  title: movie.title,
  posterPath: movie.poster_path,
  releaseDate: movie.release_date,
  vote: movie.vote_average,
  voteCount: movie.vote_count,
  overview: movie.overview,
  genreIds: movie.genre_ids,
  href: screenlogRoutes.movie(movie.id),
});

export const toTvShowCard = (tvShow: TvShowSummary): MediaCardData => ({
  id: tvShow.id,
  title: tvShow.name,
  posterPath: tvShow.poster_path,
  releaseDate: tvShow.first_air_date,
  vote: tvShow.vote_average,
  voteCount: tvShow.vote_count,
  overview: tvShow.overview,
  genreIds: tvShow.genre_ids,
  href: screenlogRoutes.tvShow(tvShow.id),
});

export const getMediaSections = (data: MovieDetails | TvShowDetails, isTVShow: boolean) => {
  if (isTVShow) {
    const tvShow = data as TvShowDetails;
    return {
      certification: getTvShowCertification(tvShow),
      stats: getTvShowStats(tvShow),
      cast: getTvShowCast(tvShow.aggregate_credits?.cast ?? []),
      keyCrew: getKeyCrew(tvShow.credits.crew, tvShow.created_by),
      seasons: getSelectableSeasons(tvShow.seasons),
      recommendations: (tvShow.recommendations?.results ?? []).map(toTvShowCard),
    };
  }

  const movie = data as MovieDetails;
  return {
    certification: getMovieCertification(movie),
    stats: getMovieStats(movie),
    cast: [...movie.credits.cast].sort(byOrder),
    keyCrew: getKeyCrew(movie.credits.crew),
    seasons: [],
    recommendations: (movie.recommendations?.results ?? []).map(toMovieCard),
  };
};

export const getTrailerUrl = (videos: VideoList | undefined) => {
  const trailers = videos?.results.filter(({ site, type }) => site === "YouTube" && type === "Trailer") ?? [];
  const trailer = trailers.find(({ official }) => official) ?? trailers[0];
  return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null;
};
