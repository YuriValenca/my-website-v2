"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useBreakpoint } from "@/shared/hooks/useBreakpoint";
import { screenlogRoutes } from "../../(helpers)/routes";
import HeaderOption, { MenuState } from "./HeaderOption";
import SearchIcon from "../../../../../shared/assets/icons/searchIcon.svg";
import FlameIcon from "../../../../../shared/assets/icons/flameIcon.svg";
import TicketIcon from "../../../../../shared/assets/icons/ticketIcon.svg";
import TrophyIcon from "../../../../../shared/assets/icons/trophyIcon.svg";
import TVIcon from "../../../../../shared/assets/icons/tvIcon.svg";
import { HeaderWrapper, OptionsContainer, SearchContainer, Title } from "./style";
import SearchBar from "./SearchBar";
import SearchOverlay from "./SearchOverlay";

interface OpenMenu {
  category: string;
  state: Exclude<MenuState, "closed">;
}

const ScreenlogHeader = () => {
  const router = useRouter();
  const [showSearchBar, setShowSearchBar] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu | null>(null);
  const isMobile = useBreakpoint("tablet");
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isMobile) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSearchBar(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile]);

  const getMenuState = (category: string): MenuState =>
    openMenu?.category === category ? openMenu.state : "closed";

  // Opening one menu replaces the other; closing only clears the menu that asked, so a late close can't shut a newer one
  const changeMenuState = (category: string) => (state: MenuState) => {
    setOpenMenu((current) => {
      if (state !== "closed") return { category, state };
      return current?.category === category ? null : current;
    });
  };

  return (
    <>
      <HeaderWrapper>
        <OptionsContainer>
          <Title onClick={() => router.push(screenlogRoutes.home())}>Screenlog</Title>
          <HeaderOption
            category="Movies"
            menuState={getMenuState("Movies")}
            onMenuStateChange={changeMenuState("Movies")}
            options={[
              { text: "Popular", to: screenlogRoutes.list("movies", "popular"), icon: <FlameIcon /> },
              { text: "Now playing", to: screenlogRoutes.list("movies", "now-playing"), icon: <TicketIcon /> },
              { text: "Top rated", to: screenlogRoutes.list("movies", "top-rated"), icon: <TrophyIcon /> },
            ]}
            browseAll={{ text: "Browse all movies", to: screenlogRoutes.list("movies", "popular") }}
          />
          <HeaderOption
            category="TV Shows"
            menuState={getMenuState("TV Shows")}
            onMenuStateChange={changeMenuState("TV Shows")}
            options={[
              { text: "Popular", to: screenlogRoutes.list("tv-shows", "popular"), icon: <FlameIcon /> },
              { text: "On the air", to: screenlogRoutes.list("tv-shows", "now-playing"), icon: <TVIcon /> },
              { text: "Top rated", to: screenlogRoutes.list("tv-shows", "top-rated"), icon: <TrophyIcon /> },
            ]}
            browseAll={{ text: "Browse all TV shows", to: screenlogRoutes.list("tv-shows", "popular") }}
          />
        </OptionsContainer>
        <SearchContainer ref={searchContainerRef}>
          {!isMobile && (
            <SearchBar visible={showSearchBar} onClose={() => setShowSearchBar(false)} />
          )}
          <SearchIcon onClick={() => setShowSearchBar((prev) => !prev)} />
        </SearchContainer>
      </HeaderWrapper>
      {isMobile && (
        <SearchOverlay visible={showSearchBar} onClose={() => setShowSearchBar(false)} />
      )}
    </>
  );
};

export default ScreenlogHeader;
