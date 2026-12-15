"use client";

import Spinner from "@/shared/components/Spinner";
import Button from "@/shared/components/Button";
import { theme } from "@/shared/theme/theme";
import { formatDate } from "@/shared/utils/stringUtils";
import PlayIcon from "../../../../../shared/assets/icons/playIcon.svg";
import { useGetMovie } from "../../(hooks)/useMovies";
import { useGetTvShow } from "../../(hooks)/useTVShows";
import { getMediaSections, getTrailerUrl } from "../../(helpers)/mediaDetails";
import { tmdbImage } from "../../(helpers)/tmdbImage";
import { TvShowDetails } from "../../(types)/tv-shows";
import { MovieDetails } from "../../(types)/movies";
import GenreTags from "../GenreTags";
import RatingScore from "../RatingScore";
import CastList from "../CastList";
import KeyCrew from "../KeyCrew";
import DetailSection from "../DetailSection";
import DetailStats from "../DetailStats";
import EmptyState from "../EmptyState";
import MediaCarousel from "../MediaCarousel";
import SeasonsPanel from "../SeasonsPanel";
import {
  ActionsWrapper, BackdropFade, BackdropImage, BackdropWrapper, Certification, HeroSection,
  InfoWrapper, MediaDetailWrapper, MediaTitle, OverviewContent, OverviewRow, PosterImage, RatingCount,
  Tagline, TextInfo } from "./style";

interface MediaDetailsProps {
  id: number;
  isTVShow?: boolean;
}

const MIN_STATS_TO_SHOW = 2;

const MediaDetails = ({ id, isTVShow = false }: MediaDetailsProps) => {
  const movieQuery = useGetMovie(id, !isTVShow);
  const tvQuery = useGetTvShow(id, isTVShow);
  const { data, isLoading, refetch } = isTVShow ? tvQuery : movieQuery;

  const mediaTitle = isTVShow ? (data as TvShowDetails)?.name : (data as MovieDetails)?.title;

  const displayTextInfo = () => {
    const textInfo: string[] = [];

    if (isTVShow) {
      const tvShow = data as TvShowDetails;
      if (tvShow.first_air_date) textInfo.push(formatDate(tvShow.first_air_date, 'yearOnly') ?? '');
      if (tvShow.episode_run_time?.[0]) textInfo.push(`${tvShow.episode_run_time[0]}min / ep`);
      if (tvShow.number_of_seasons) textInfo.push(`${tvShow.number_of_seasons} seasons`);
      if (tvShow.number_of_episodes) textInfo.push(`${tvShow.number_of_episodes} eps`);
    } else {
      const movie = data as MovieDetails;
      if (movie.release_date) textInfo.push(formatDate(movie.release_date, 'yearOnly') ?? '');
      if (movie.runtime) textInfo.push(`${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`);
      if (movie.status) textInfo.push(movie.status);
    }

    return textInfo.join(' • ');
  };

  if (isLoading) return <Spinner />;
  if (!data) {
    return (
      <EmptyState
        title={`Couldn't load this ${isTVShow ? "show" : "movie"}`}
        message="It may have been removed from TMDB, or the connection failed."
        action={{ label: "Try again", onClick: () => refetch() }}
      />
    );
  }

  const { certification, stats, cast, keyCrew, seasons, recommendations } = getMediaSections(data, isTVShow);
  const trailerUrl = getTrailerUrl(data.videos);
  const hasStats = stats.length >= MIN_STATS_TO_SHOW;

  return (
    <MediaDetailWrapper>
      <BackdropWrapper>
        {data?.backdrop_path ? <BackdropImage
          src={tmdbImage(data.backdrop_path, "original")}
        /> : null}
        <BackdropFade />
      </BackdropWrapper>
      <HeroSection>
        <PosterImage
          path={data.poster_path}
          size="w500"
          alt={mediaTitle}
          loading="eager"
        />
        <InfoWrapper>
          <GenreTags genres={data.genres} mediaType={isTVShow ? "tv-shows" : "movies"} />
          <MediaTitle>{mediaTitle}</MediaTitle>
          {data.tagline && <Tagline>&ldquo;{data.tagline}&rdquo;</Tagline>}
          <TextInfo>
            {certification && <Certification>{certification}</Certification>}
            {displayTextInfo()}
          </TextInfo>
          <RatingScore vote={data.vote_average} />
          {!!data?.vote_count &&
            <RatingCount>
              {'Averaged from ' + data.vote_count + ' users'}
            </RatingCount>
          }
          {trailerUrl &&
            <ActionsWrapper>
              <Button
                bg={theme.colors.neutral.gray100}
                textColor={theme.colors.text.dark}
                text="Watch trailer"
                icon={<PlayIcon />}
                onClick={() => window.open(trailerUrl, "_blank", "noopener,noreferrer")}
              />
            </ActionsWrapper>
          }
        </InfoWrapper>
      </HeroSection>
      {(data.overview || hasStats) &&
        <OverviewRow>
          {data.overview &&
            <DetailSection title="Overview">
              <OverviewContent>{data.overview}</OverviewContent>
            </DetailSection>
          }
          {hasStats &&
            <DetailSection title="Details">
              <DetailStats stats={stats} />
            </DetailSection>
          }
        </OverviewRow>
      }
      {cast.length > 0 &&
        <DetailSection title="Cast">
          <CastList cast={cast} />
        </DetailSection>
      }
      {keyCrew.length > 0 &&
        <DetailSection title="Key crew">
          <KeyCrew crew={keyCrew} />
        </DetailSection>
      }
      {seasons.length > 0 &&
        <SeasonsPanel key={data.id} tvShowId={data.id} seasons={seasons} />
      }
      {recommendations.length > 0 &&
        <DetailSection title="More like this">
          <MediaCarousel items={recommendations} isTVShow={isTVShow} />
        </DetailSection>
      }
    </MediaDetailWrapper>
  );
};

export default MediaDetails;
