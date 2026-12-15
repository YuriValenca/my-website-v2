import { FocusEvent, KeyboardEvent, PointerEvent, useEffect, useId, useRef } from "react";
import { usePathname } from "next/navigation";
import BackIcon from "../../../../../../shared/assets/icons/backIcon.svg";
import FilterIcon from "../../../../../../shared/assets/icons/filterIcon.svg";
import { Option } from "../../../(types)/screenlog";
import {
  BrowseAllHint, BrowseAllItem, BrowseAllText, HeaderOptionWrapper, OptionItem, OptionsList, OptionTrigger,
} from "./style";

// "hover" follows the mouse; "pinned" comes from a click and stays open until the trigger or something outside is clicked
export type MenuState = "closed" | "hover" | "pinned";

interface HeaderOptionProps {
  category: string,
  options: Option[],
  browseAll: Omit<Option, "icon">,
  menuState: MenuState,
  onMenuStateChange: (state: MenuState) => void,
}

const BROWSE_ALL_HINT = "Filter by genre, year, rating and more";

const isMousePointer = (event: PointerEvent) => event.pointerType === "mouse";

const HeaderOption = ({ category, options, browseAll, menuState, onMenuStateChange }: HeaderOptionProps) => {
  const pathname = usePathname();
  const menuId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isOpen = menuState !== "closed";

  const isCurrent = (option: Option) => pathname === option.to;
  const isSectionActive = options.some(isCurrent);

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsidePress = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) onMenuStateChange("closed");
    };
    document.addEventListener("mousedown", closeOnOutsidePress);
    return () => document.removeEventListener("mousedown", closeOnOutsidePress);
  }, [isOpen, onMenuStateChange]);

  const close = () => onMenuStateChange("closed");

  const handlePointerEnter = (event: PointerEvent) => {
    if (isMousePointer(event) && menuState === "closed") onMenuStateChange("hover");
  };

  const handlePointerLeave = (event: PointerEvent) => {
    if (isMousePointer(event) && menuState === "hover") close();
  };

  const handleTriggerClick = () => {
    onMenuStateChange(menuState === "pinned" ? "closed" : "pinned");
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !isOpen) return;
    close();
    triggerRef.current?.focus();
  };

  const handleBlur = (event: FocusEvent) => {
    if (!wrapperRef.current?.contains(event.relatedTarget)) close();
  };

  return (
    <HeaderOptionWrapper
      ref={wrapperRef}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <OptionTrigger
        ref={triggerRef}
        type="button"
        isOpen={isOpen}
        isActive={isSectionActive}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={handleTriggerClick}
      >
        {category}
        <BackIcon />
      </OptionTrigger>
      {isOpen && (
        <OptionsList id={menuId}>
          {options.map((option) => (
            <li key={option.text}>
              <OptionItem
                href={option.to}
                isCurrent={isCurrent(option)}
                aria-current={isCurrent(option) ? "page" : undefined}
                onClick={close}
              >
                {option.icon}
                {option.text}
              </OptionItem>
            </li>
          ))}
          <li>
            <BrowseAllItem href={browseAll.to} onClick={close}>
              <FilterIcon />
              <BrowseAllText>
                {browseAll.text}
                <BrowseAllHint>{BROWSE_ALL_HINT}</BrowseAllHint>
              </BrowseAllText>
            </BrowseAllItem>
          </li>
        </OptionsList>
      )}
    </HeaderOptionWrapper>
  );
};

export default HeaderOption;
