// Counts and section checks used by the home page, the menus and the stats row.

import { visible } from "./visible";
import { navItems } from "../data/nav";
import { projects } from "../data/projects";
import { activities } from "../data/activities";
import { achievements } from "../data/achievements";
import { education } from "../data/education";
import { experience } from "../data/experience";
import { skillGroups } from "../data/skills";

/** Number of visible items for each list. A stat with `from: "projects"` reads from here. */
export const counts = {
  projects: visible(projects).length,
  skills: visible(skillGroups).reduce((sum, group) => sum + visible(group.items).length, 0),
  activities: visible(activities).length,
  achievements: visible(achievements).length,
  education: visible(education).length,
  experience: visible(experience).length,
};

/** A section with nothing to show is left out of the page and its menu link is removed. */
export const hasSection = (id) => !(id in counts) || counts[id] > 0;

export const navLinks = visible(navItems).filter((item) => hasSection(item.id));
