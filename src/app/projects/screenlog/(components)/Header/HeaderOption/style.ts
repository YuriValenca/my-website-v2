import { theme } from "@/shared/theme/theme";
import styled from "@emotion/styled";
import Link from "next/link";

const focusRing = `
  &:focus-visible {
    outline: 2px solid ${theme.colors.border.focus};
    outline-offset: -2px;
  }
`;

// On narrow screens the menu anchors to the header instead, so the right-hand trigger can't push it off-screen
export const HeaderOptionWrapper = styled.div`
  position: relative;

  @media (max-width: ${theme.breakpoints.sm}) {
    position: static;
  }
`;

export const OptionTrigger = styled.button<{ isOpen: boolean, isActive: boolean }>`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.micro};
  padding: ${theme.spacing.micro} ${theme.spacing.none};
  border: none;
  background-color: transparent;
  font-family: ${theme.fontFamily.noto};
  font-size: ${theme.fontSize.normal};
  color: ${({ isActive }) => (isActive ? theme.colors.accent.blue : theme.colors.text.primary)};
  cursor: pointer;
  ${focusRing};

  svg {
    width: ${theme.spacing.small};
    height: ${theme.spacing.small};
    transform: rotate(${({ isOpen }) => (isOpen ? "90deg" : "-90deg")});
    transition: transform 0.2s ease;
  }
`;

export const OptionsList = styled.ul`
  position: absolute;
  top: 100%;
  left: -${theme.spacing.small};
  z-index: 3;
  width: 260px;
  margin: ${theme.spacing.none};
  padding: ${theme.spacing.micro} ${theme.spacing.none};
  list-style: none;
  background-color: ${theme.colors.background.surface};
  border: 1px solid ${theme.colors.border.default};
  border-radius: ${theme.borderRadius.medium};

  @media (max-width: ${theme.breakpoints.sm}) {
    left: 6%;
    right: 6%;
    width: auto;
  }
`;

const menuItem = `
  display: flex;
  align-items: center;
  gap: ${theme.spacing.xsmall};
  padding: ${theme.spacing.xsmall} ${theme.spacing.small};
  font-family: ${theme.fontFamily.noto};
  font-size: ${theme.fontSize.md};
  text-decoration: none;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: ${theme.colors.background.surfaceHover};
  }

  svg {
    width: ${theme.spacing.default};
    height: ${theme.spacing.default};
    flex-shrink: 0;
  }

  ${focusRing};
`;

export const OptionItem = styled(Link, {
  shouldForwardProp: (prop) => prop !== "isCurrent",
})<{ isCurrent: boolean }>`
  ${menuItem};
  color: ${({ isCurrent }) => (isCurrent ? theme.colors.accent.blue : theme.colors.text.primary)};
  background-color: ${({ isCurrent }) => (isCurrent ? theme.colors.accent.blueSoft : "transparent")};
`;

export const BrowseAllItem = styled(Link)`
  ${menuItem};
  margin-top: ${theme.spacing.micro};
  padding-block: ${theme.spacing.small};
  border-top: 1px solid ${theme.colors.border.default};
  color: ${theme.colors.text.primary};
`;

export const BrowseAllText = styled.span`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const BrowseAllHint = styled.span`
  font-size: ${theme.fontSize.xsm};
  color: ${theme.colors.text.secondary};
`;
