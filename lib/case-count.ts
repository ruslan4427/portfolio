import { projects } from "@/content/projects";

// Case counts in copy come from content, so they can't go stale again
// ("Five" outlived the sixth case for weeks in metadata, OG images and /about).
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/** "six" */
export const caseCountWord = WORDS[projects.length] ?? String(projects.length);
/** "Six" */
export const CaseCountWord = caseCountWord.charAt(0).toUpperCase() + caseCountWord.slice(1);
