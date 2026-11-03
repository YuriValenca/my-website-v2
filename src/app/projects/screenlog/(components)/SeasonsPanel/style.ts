import styled from "@emotion/styled";
import { theme } from "@/shared/theme/theme";

export const SeasonSummary = styled.p`
  font-size: ${theme.fontSize.md};
  color: ${theme.colors.text.secondary};
`;

export const SeasonOverview = styled.p`
  margin-top: ${theme.spacing.xsmall};
  font-size: ${theme.fontSize.md};
  line-height: 1.5;
  color: ${theme.colors.text.secondary};
`;

export const SeasonBlock = styled.div`
  margin-top: ${theme.spacing.medium};
`;

export const SeasonBlockTitle = styled.p`
  font-size: ${theme.fontSize.md};
  font-weight: 500;
  color: ${theme.colors.text.primary};
`;

export const EpisodeList = styled.div`
  display: flex;
  flex-direction: column;
`;
