"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FilterIcon from "../../../../../shared/assets/icons/filterIcon.svg";
import Spinner from "@/shared/components/Spinner";
import Modal from "@/shared/components/Modal";
import { useBreakpoint } from "@/shared/hooks/useBreakpoint";
import { formatDate } from "@/shared/utils/stringUtils";
import { DiscoverFilters, getCategoryFilters, toFilterSearchParams } from "../../(helpers)/discoverFilters";
import DiscoverFiltersPanel from "../DiscoverFiltersPanel";
import EmptyState from "../EmptyState";
import { TOP_RATED_MIN_VOTES } from "../../(api)/movies";
import { TOP_RATED_TV_MIN_VOTES } from "../../(api)/tv-shows";
import { flattenUniqueItems, useMediaList } from "../../(hooks)/useMediaList";
import { useGenreNames } from "../../(hooks)/useGenreNames";
import { useInfiniteScroll } from "../../(hooks)/useInfiniteScroll";
import { LIST_CATEGORIES, ListCategory, ListMediaType, screenlogRoutes } from "../../(helpers)/routes";
import MediaCard from "../MediaCard";
import MediaListRow from "../MediaListRow";
import SegmentedControl from "../SegmentedControl";
import {
  CategoryTab, CategoryTabs, FiltersButton, FiltersSidebar, ListBody, ListDescription, ListTitle, ListToolbar,
  MediaGrid, MediaListWrapper, MediaRows, ResultsColumn, ToolbarActions, TotalCount,
} from "./style";

interface MediaListProps {
  mediaType: ListMediaType;
  category: ListCategory;
  filters: DiscoverFilters;
}

const FILTERS_MODAL_WIDTH = "min(360px, 90%)";

type ViewMode = "grid" | "list";

interface ListCopy {
  title: string;
  noun: string;
  tabs: Record<ListCategory, string>;
  descriptions: Record<ListCategory, string>;
}

const LIST_COPY: Record<ListMediaType, ListCopy> = {
  movies: {
    title: "Movies",
    noun: "movies",
    tabs: { popular: "Popular", "now-playing": "Now playing", "top-rated": "Top rated" },
    descriptions: {
      popular: "What everyone is watching right now.",
      "now-playing": "Released in theatres over the last six weeks.",
      "top-rated": `The highest rated movies with at least ${TOP_RATED_MIN_VOTES.toLocaleString("en-US")} votes.`,
    },
  },
  "tv-shows": {
    title: "TV Shows",
    noun: "shows",
    tabs: { popular: "Popular", "now-playing": "On the air", "top-rated": "Top rated" },
    descriptions: {
      popular: "What everyone is watching right now.",
      "now-playing": "Shows with a new episode airing this week.",
      "top-rated": `The highest rated shows with at least ${TOP_RATED_TV_MIN_VOTES.toLocaleString("en-US")} votes.`,
    },
  },
};

const VIEW_MODES: { value: ViewMode; label: string }[] = [
  { value: "grid", label: "Grid" },
  { value: "list", label: "List" },
];

const MediaList = ({ mediaType, category, filters }: MediaListProps) => {
  const router = useRouter();
  const isCompact = useBreakpoint("lg");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isFiltersModalOpen, setIsFiltersModalOpen] = useState(false);
  const getGenreNames = useGenreNames(mediaType === "tv-shows");
  const {
    data, isLoading, isError, refetch, fetchNextPage, hasNextPage, isFetchingNextPage,
  } = useMediaList(mediaType, filters);
  const sentinelRef = useInfiniteScroll(fetchNextPage, hasNextPage && !isFetchingNextPage);

  const copy = LIST_COPY[mediaType];
  const items = flattenUniqueItems(data);
  const totalResults = data?.pages[0]?.totalResults;

  const searchWith = (newFilters: DiscoverFilters) => {
    setIsFiltersModalOpen(false);
    router.push(screenlogRoutes.list(mediaType, category, toFilterSearchParams(newFilters)));
  };

  // Keyed by the applied filters so the draft resets when a search or a tab changes them
  const filtersPanel = (
    <DiscoverFiltersPanel
      key={JSON.stringify(filters)}
      mediaType={mediaType}
      appliedFilters={filters}
      defaultFilters={getCategoryFilters(mediaType, category)}
      onSearch={searchWith}
    />
  );

  const renderResults = () => {
    if (isLoading) return <Spinner />;

    if (isError) {
      return (
        <EmptyState
          title={`Couldn't load these ${copy.noun}`}
          message="Something went wrong while reaching TMDB."
          action={{ label: "Try again", onClick: () => refetch() }}
        />
      );
    }

    if (items.length === 0) {
      return (
        <EmptyState
          title={`No ${copy.noun} match these filters`}
          message="Try removing a few filters or widening the ranges."
          action={{ label: "Reset filters", onClick: () => searchWith(getCategoryFilters(mediaType, category)) }}
        />
      );
    }

    if (viewMode === "list") {
      return (
        <MediaRows>
          {items.map((item, index) => (
            <MediaListRow
              key={item.id}
              rank={index + 1}
              item={item}
              meta={[formatDate(item.releaseDate, "yearOnly"), ...getGenreNames(item.genreIds)].filter(Boolean).join(" • ")}
            />
          ))}
        </MediaRows>
      );
    }

    return (
      <MediaGrid>
        {items.map(({ id, href, title, posterPath, releaseDate, vote, genreIds }) => (
          <MediaCard
            key={id}
            href={href}
            title={title}
            posterPath={posterPath}
            releaseDate={releaseDate}
            vote={vote}
            label={getGenreNames(genreIds)[0]}
          />
        ))}
      </MediaGrid>
    );
  };

  return (
    <MediaListWrapper>
      <ListTitle>{copy.title}</ListTitle>
      <CategoryTabs>
        {LIST_CATEGORIES.map((tabCategory) => (
          <CategoryTab
            key={tabCategory}
            href={screenlogRoutes.list(mediaType, tabCategory)}
            isActive={tabCategory === category}
          >
            {copy.tabs[tabCategory]}
          </CategoryTab>
        ))}
      </CategoryTabs>
      <ListToolbar>
        <ListDescription>
          {copy.descriptions[category]}
          {!!totalResults && <TotalCount>{totalResults.toLocaleString("en-US")} {copy.noun}</TotalCount>}
        </ListDescription>
        <ToolbarActions>
          {isCompact &&
            <FiltersButton onClick={() => setIsFiltersModalOpen(true)}>
              <FilterIcon />
              Filters
            </FiltersButton>
          }
          <SegmentedControl label="View" options={VIEW_MODES} value={viewMode} onChange={setViewMode} />
        </ToolbarActions>
      </ListToolbar>
      <ListBody>
        {!isCompact && <FiltersSidebar>{filtersPanel}</FiltersSidebar>}
        <ResultsColumn>
          {renderResults()}
          <div ref={sentinelRef} />
          {isFetchingNextPage && <Spinner />}
        </ResultsColumn>
      </ListBody>
      {isCompact &&
        <Modal
          isVisible={isFiltersModalOpen}
          onClose={() => setIsFiltersModalOpen(false)}
          title="Filters"
          position="left"
          width={FILTERS_MODAL_WIDTH}
        >
          {filtersPanel}
        </Modal>
      }
    </MediaListWrapper>
  );
};

export default MediaList;
