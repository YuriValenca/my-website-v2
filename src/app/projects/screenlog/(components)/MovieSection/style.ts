import styled from "@emotion/styled";
import Link from "next/link";
import { theme } from "@/shared/theme/theme";

export const SectionWrapper = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.xsmall};
`;

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.default};
`;

export const SectionTitle = styled.h2`
  font-family: ${theme.fontFamily.playfair};
  font-size: ${theme.fontSize.h3};
  font-weight: normal;
  color: ${theme.colors.text.primary};
`;

export const SectionBadge = styled.span<{ color: string }>`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.xsmall};
  padding: ${theme.spacing.micro} ${theme.spacing.xsmall};
  border: 1px solid ${({ color }) => color};
  border-radius: ${theme.borderRadius.small};
  font-size: ${theme.fontSize.sm};
  letter-spacing: 1px;
  text-transform: uppercase;
  white-space: nowrap;
  color: ${({ color }) => color};

  svg {
    width: ${theme.spacing.default};
    height: ${theme.spacing.default};
  }
`;

export const SeeAllLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.micro};
  margin-left: auto;
  font-size: ${theme.fontSize.md};
  white-space: nowrap;
  color: ${theme.colors.text.secondary};
  transition: color 0.15s ease;

  &:hover {
    color: ${theme.colors.text.primary};
  }

  &:focus-visible {
    outline: 2px solid ${theme.colors.border.focus};
    outline-offset: 2px;
  }

  svg {
    width: ${theme.spacing.small};
    height: ${theme.spacing.small};
    transform: rotate(180deg);
  }
`;
