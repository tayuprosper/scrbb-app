// Same icon set as scrbb-admin's cover picker, so every module/track cover
// made in the CMS renders correctly here. "color-wand" is kept for the
// static marketing course copy in courseSeo.ts.
import {
  IoDocumentText,
  IoCalculator,
  IoReceipt,
  IoShieldCheckmark,
  IoBusiness,
  IoLaptop,
  IoChatbubbles,
  IoMail,
  IoLanguage,
  IoBriefcase,
  IoTrendingUp,
  IoSchool,
  IoBook,
  IoMegaphone,
  IoCash,
  IoPeople,
  IoSparkles,
  IoHardwareChip,
  IoLockClosed,
  IoBulb,
  IoScale,
  IoWallet,
  IoRocket,
  IoGlobe,
  IoColorWand,
} from "react-icons/io5";
import { createElement } from "react";
import type { IconBaseProps, IconType } from "react-icons";

export const ICON_MAP: Record<string, IconType> = {
  "document-text": IoDocumentText,
  calculator: IoCalculator,
  receipt: IoReceipt,
  "shield-checkmark": IoShieldCheckmark,
  business: IoBusiness,
  laptop: IoLaptop,
  chatbubbles: IoChatbubbles,
  mail: IoMail,
  language: IoLanguage,
  briefcase: IoBriefcase,
  "trending-up": IoTrendingUp,
  school: IoSchool,
  book: IoBook,
  megaphone: IoMegaphone,
  cash: IoCash,
  people: IoPeople,
  sparkles: IoSparkles,
  "hardware-chip": IoHardwareChip,
  "lock-closed": IoLockClosed,
  bulb: IoBulb,
  scale: IoScale,
  wallet: IoWallet,
  rocket: IoRocket,
  globe: IoGlobe,
  "color-wand": IoColorWand,
};

export function getIcon(name: string | null | undefined): IconType {
  return ICON_MAP[name ?? ""] ?? IoBook;
}

export function CoverIcon({
  name,
  ...props
}: { name: string | null | undefined } & Omit<IconBaseProps, "name">) {
  return createElement(getIcon(name), props);
}
