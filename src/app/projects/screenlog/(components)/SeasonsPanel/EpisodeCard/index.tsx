import { formatDate } from "@/shared/utils/stringUtils";
import { Episode } from "../../../(types)/tv-shows";
import {
  EpisodeInfo, EpisodeMeta, EpisodeNumber, EpisodeOverview, EpisodeRating, EpisodeStill, EpisodeTitle, EpisodeWrapper,
} from "./style";

interface EpisodeCardProps {
  episode: Episode;
}

const getMeta = ({ air_date, runtime }: Episode) =>
  [formatDate(air_date ?? undefined, "long"), runtime ? `${runtime}m` : null].filter(Boolean).join(" • ");

const EpisodeCard = ({ episode }: EpisodeCardProps) => {
  const { name, episode_number, still_path, overview, vote_average, vote_count } = episode;

  return (
    <EpisodeWrapper>
      <EpisodeStill path={still_path} size="w300" alt="" />
      <EpisodeInfo>
        <EpisodeTitle>
          <EpisodeNumber>E{episode_number}</EpisodeNumber>
          {name}
        </EpisodeTitle>
        <EpisodeMeta>
          {getMeta(episode)}
          {vote_count > 0 && <EpisodeRating voteValue={vote_average}>{vote_average.toFixed(1)}</EpisodeRating>}
        </EpisodeMeta>
        {overview && <EpisodeOverview>{overview}</EpisodeOverview>}
      </EpisodeInfo>
    </EpisodeWrapper>
  );
};

export default EpisodeCard;
