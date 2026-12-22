import { CORE_CSE_DIFFERENCES } from './differences/coreCseDifferences';
import { CORE_CSE_DIFFERENCES_EXTRA } from './differences/coreCseDifferencesExtra';
import { AIML_ED_ENV_DIFFERENCES } from './differences/aimlEdEnvDifferences';
import { AIML_ED_ENV_DIFFERENCES_EXTRA } from './differences/aimlEdEnvDifferencesExtra';

export interface DifferenceEntry {
  id: string;
  subject: string;
  courseCode: string;
  moduleLabel: string; // e.g., 'Module I'
  title: string; // e.g., 'DFA vs NFA'
  tag?: 'High-Yield' | 'Frequent PYQ' | '2–5 Marks';
  columns: string[]; // e.g., ['DFA', 'NFA'] or ['Hub', 'Switch', 'Router']
  rows: Array<{
    basis: string;
    values: string[]; // Must match columns.length
  }>;
  examTip?: string;
}

export const BPUT_5TH_SEM_DIFFERENCES: DifferenceEntry[] = [
  ...CORE_CSE_DIFFERENCES,
  ...CORE_CSE_DIFFERENCES_EXTRA,
  ...AIML_ED_ENV_DIFFERENCES,
  ...AIML_ED_ENV_DIFFERENCES_EXTRA,
];

export function getDifferencesForSubject(subject: string): DifferenceEntry[] {
  return BPUT_5TH_SEM_DIFFERENCES.filter((d) => d.subject === subject);
}
