export type MatchMode = 'class+tag' | 'tagOnly' | 'strict';
export type DuplicateAction = 'remove' | 'comment' | 'summaryComment';

export interface SimplifierOptions {
  mode: MatchMode;
  action: DuplicateAction;
  keepCount: number;
  ignoreTags: string[];
}

export interface SimplifyResult {
  html: string;
  duplicatesFound: number;
  containersModified: number;
}
