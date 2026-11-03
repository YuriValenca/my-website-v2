import styled from "@emotion/styled";
import { theme } from "@/shared/theme/theme";
import { getRatingColor } from "../../../(helpers)/getRatingColor";
import TmdbImage from "../../TmdbImage";

export const EpisodeWrapper = styled.div`
  display: grid;
  grid-template-columns: 200px 1fr;
  align-items: start;
  gap: ${theme.spacing.default};
  padding-block: ${theme.spacing.small};
  border-bottom: 1px solid ${theme.colors.border.default};

  @media (max-width: ${theme.breakpoints.tablet}) {
    grid-template-columns: 120px 1fr;
    gap: ${theme.spacing.small};
  }
`;

export const EpisodeStill = styled(TmdbImage)`
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border: 1px solid ${theme.colors.screenlog.posterBorder};
  border-radius: ${theme.borderRadius.small};
  background-color: ${theme.colors.screenlog.posterBackground};
`;

export const EpisodeInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.micro};
  min-width: 0;
`;

export const EpisodeTitle = styled.p`
  font-size: ${theme.fontSize.normal};
  font-weight: 500;
  color: ${theme.colors.text.primary};
`;

export const EpisodeNumber = styled.span`
  margin-right: ${theme.spacing.xsmall};
  color: ${theme.colors.text.secondary};
`;

export const EpisodeMeta = styled.p`
  display: flex;
  align-items: baseline;
  gap: ${theme.spacing.xsmall};
  font-size: ${theme.fontSize.sm};
  color: ${theme.colors.text.secondary};
`;

export const EpisodeRating = styled.span<{ voteValue: number }>`
  font-size: ${theme.fontSize.md};
  font-weight: bold;
  color: ${({ voteValue }) => getRatingColor(voteValue)};
`;

export const EpisodeOverview = styled.p`
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: ${theme.fontSize.md};
  line-height: 1.5;
  color: ${theme.colors.text.secondary};

  @media (max-width: ${theme.breakpoints.tablet}) {
    -webkit-line-clamp: 2;
  }
`;
