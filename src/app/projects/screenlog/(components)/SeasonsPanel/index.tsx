import { useState } from "react";
import Spinner from "@/shared/components/Spinner";
import { formatDate } from "@/shared/utils/stringUtils";
import { useGetTvSeason } from "../../(hooks)/useTVShows";
import { getSeasonCast, SPECIALS_SEASON } from "../../(helpers)/mediaDetails";
import { Season } from "../../(types)/tv-shows";
import CastList from "../CastList";
import DetailSection from "../DetailSection";
import SegmentedControl from "../SegmentedControl";
import EpisodeCard from "./EpisodeCard";
import { EpisodeList, SeasonBlock, SeasonBlockTitle, SeasonOverview, SeasonSummary } from "./style";

interface SeasonsPanelProps {
  tvShowId: number;
  seasons: Season[];
}

const toSeasonOption = ({ season_number }: Season) => ({
  value: String(season_number),
  label: season_number === SPECIALS_SEASON ? "Specials" : `S${season_number}`,
});

const getSeasonSummary =({ air_date, episode_count }: Season) =>
  [formatDate(air_date ?? undefined, "yearOnly"), `${episode_count} episodes`].filter(Boolean).join(" • ");

const SeasonsPanel = ({ tvShowId, seasons }: SeasonsPanelProps) => {
  const [seasonNumber, setSeasonNumber] = useState(seasons[0].season_number);
  const { data, isLoading } = useGetTvSeason(tvShowId, seasonNumber);

  const season = seasons.find(({ season_number }) => season_number === seasonNumber) ?? seasons[0];

  const renderSeasonContent = () => {
    if (isLoading || !data) return <Spinner />;

    const cast = getSeasonCast(data.aggregate_credits?.cast ?? []);

    return (
      <>
        {cast.length > 0 &&
          <SeasonBlock>
            <SeasonBlockTitle>Season cast</SeasonBlockTitle>
            <CastList cast={cast} />
          </SeasonBlock>
        }
        <SeasonBlock>
          <SeasonBlockTitle>Episodes</SeasonBlockTitle>
          <EpisodeList>
            {data.episodes.map((episode) => <EpisodeCard key={episode.id} episode={episode} />)}
          </EpisodeList>
        </SeasonBlock>
      </>
    );
  };

  return (
    <DetailSection
      title="Seasons"
      actions={
        <SegmentedControl
          label="Season"
          options={seasons.map(toSeasonOption)}
          value={String(seasonNumber)}
          onChange={(value) => setSeasonNumber(Number(value))}
        />
      }
    >
      <SeasonSummary>{getSeasonSummary(season)}</SeasonSummary>
      {season.overview && <SeasonOverview>{season.overview}</SeasonOverview>}
      {renderSeasonContent()}
    </DetailSection>
  );
};

export default SeasonsPanel;
