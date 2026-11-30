"use client";

import { createContext, useContext, type ReactNode } from "react";

type DestinationSection = { id: string; label: string; visible: boolean };
export type LinkDestination = { title: string; slug: string; sections?: DestinationSection[] };

type Option = { value: string; label: string };
const Destinations = createContext<Option[]>([]);

export function DestinationPicker({ onSelect }: { onSelect: (value: string) => void }) {
  const options = useContext(Destinations);
  if (!options.length) return null;
  return (
    <select className="field" aria-label="Choose a page or section" value=""
      onChange={(event) => onSelect(event.target.value)}>
      <option value="" disabled>Choose a page or section</option>
      {options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
    </select>
  );
}

export default function LinkDestinations({ pages, children }: { pages: LinkDestination[]; children: ReactNode }) {
  const options = [
    { value: "/", label: "Homepage" },
    { value: "/emi-calculator", label: "EMI calculator" },
    { value: "/emi-calculator#calculator", label: "EMI calculator form" },
    ...pages.flatMap(({ title, slug, sections }) => [
      ...(slug ? [{ value: `/${slug}`, label: title }] : []),
      ...(sections ?? []).filter((section) => section.visible).map(({ id, label }) => ({
        value: `/${slug}#section-${id}`, label: title + " · " + label,
      })),
    ]),
  ];
  return <Destinations.Provider value={[...new Map(options.map((option) => [option.value, option])).values()]}>
    {children}
  </Destinations.Provider>;
}
