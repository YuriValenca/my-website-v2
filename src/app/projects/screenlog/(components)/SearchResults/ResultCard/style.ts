import styled from "@emotion/styled";
import { theme } from "@/shared/theme/theme";
import { canHover, HOVER_SCALE, HOVER_TRANSITION, hoverScale } from "../../../(helpers)/interactions";
import { MediaType } from "../../../(types)/searchResults";
import TmdbImage from "../../TmdbImage";

export const ResultCardWrapper = styled.div`
  display: flex;
  flex-direction: row;
  gap: ${theme.spacing.default};
  border: 1px solid ${theme.colors.border.default};
  border-radius: ${theme.borderRadius.medium};
  padding: ${theme.spacing.default};
  background-color: ${theme.colors.background.surface};
  transition: ${HOVER_TRANSITION};
  cursor: pointer;

  ${canHover} {
    &:hover {
      background-color: ${theme.colors.background.surfaceHover};
    }
  }

  ${hoverScale(HOVER_SCALE.subtle)};
`;

export const ResultDetailsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: ${theme.spacing.xsmall};
`;

export const PosterWrapper = styled.div<{ variant: MediaType }>`
  flex-shrink: 0;
  align-self: flex-start;
  aspect-ratio: 2 / 3;
  background-color: ${theme.colors.screenlog.posterBackground};
  border: 1px solid ${theme.colors.screenlog.posterBorder};
  border-radius: ${theme.borderRadius.small};
  overflow: hidden;
  width: ${({ variant }) => variant === "person" ? theme.spacing.enormous : theme.spacing[100]};

  @media (max-width: ${theme.breakpoints.md}) {
    width: ${({ variant }) => variant === "person" ? theme.spacing.huge : "72px"};
  }
`;

export const Poster = styled(TmdbImage)`
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
`;

export const ResultTitle = styled.p`
  font-size: ${theme.fontSize.normal};
  color: ${theme.colors.text.primary};
`;

export const MediaDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.micro};
`;

export const MediaDetailContent = styled.p`
  color: ${theme.colors.text.secondary};
  font-size: ${theme.fontSize.sm};
`;

export const PersonDetails = styled.div`
  display: flex;
  gap: ${theme.spacing.nano};
`;
