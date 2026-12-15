import styled from "@emotion/styled";
import { theme } from "@/shared/theme/theme";

export const EmptyStateWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${theme.spacing.small};
  padding: ${theme.spacing.xxxlarge} ${theme.spacing.default};
  text-align: center;
`;

export const EmptyStateTitle = styled.p`
  font-family: ${theme.fontFamily.playfair};
  font-size: ${theme.fontSize.h5};
  color: ${theme.colors.text.primary};
`;

export const EmptyStateMessage = styled.p`
  max-width: 420px;
  font-size: ${theme.fontSize.md};
  line-height: 1.5;
  color: ${theme.colors.text.secondary};
`;
