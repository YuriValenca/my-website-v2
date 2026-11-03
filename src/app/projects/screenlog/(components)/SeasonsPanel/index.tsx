import { useState } from "react";
import Spinner from "@/shared/components/Spinner";
import { formatDate } from "@/shared/utils/stringUtils";
import { useGetTvSeason } from "../../(hooks)/useTVShows";
import { SPECIALS_SEASON } from "../../(helpers)/mediaDetails";
import { Season } from "../../(types)/tv-shows";
import DetailSection from "../DetailSection";
import SegmentedControl from "../SegmentedControl";
import EpisodeCard from "./EpisodeCard";
import { EpisodeList, SeasonOverview, SeasonSummary } from "./style";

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

  const renderEpisodes = () => {
    if (isLoading) return <Spinner />;

    return (
      <EpisodeList>
        {data?.episodes.map((episode) => <EpisodeCard key={episode.id} episode={episode} />)}
      </EpisodeList>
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
      {renderEpisodes()}
    </DetailSection>
  );
};

export default SeasonsPanel;
