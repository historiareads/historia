/**
 * useReaderState.ts
 *
 * State machine for the Historia reader page.
 * Tracks which phase the reader is in and exposes simple action functions
 * so the page never dispatches raw reducer actions directly.
 *
 * Phase flow:
 *   title → (start) → reading → (advance) → reading | choice | end
 *   choice → (choose correct) → reading
 *   choice → (choose wrong)   → consequence → (nextFrame) → retry → (retry) → choice
 *
 * Used by: app/story/[slug]/read/page.tsx
 */

import { useReducer } from 'react';

// ── Data types (match API response shape) ──────────────────────────────────

/** A single image frame shown during a wrong-choice consequence sequence. */
export interface ConsequenceFrame {
  frame_number: number;
  text: string;
  image_url: string | null;
}

/** One selectable answer for a choice section. */
export interface Option {
  id: string;
  sort_order: number;
  label: string;
  sub_label: string | null;
  is_correct: boolean;
  consequence_frames: ConsequenceFrame[];
}

/** The choice prompt and its options, attached to a 'choice' type section. */
export interface Choice {
  id: string;
  prompt: string;
  options: Option[];
}

/** One unit of story content — narration, dialogue, or a branching choice moment. */
export interface Section {
  id: string;
  section_key: string;
  sort_order: number;
  type: 'narration' | 'dialogue' | 'choice';
  speaker: string | null;   // null for narration
  text: string | null;      // null for choice sections
  image_url: string | null; // null = derive from R2 convention
  choices: Choice[];        // only populated when type === 'choice'
}

/** Chapter metadata returned alongside sections from the API. */
export interface ChapterMeta {
  id: string;
  number: number;
  title: string;
}

// ── State machine ──────────────────────────────────────────────────────────

/**
 * The six screens the reader can show at any time.
 *   title       — cover screen before reading begins
 *   reading     — typewriter narration or dialogue
 *   choice      — four-button decision moment
 *   consequence — wrong-answer image frames with crimson tint
 *   retry       — "Is that the ending you want?" prompt
 *   end         — THE END screen
 */
export type Phase = 'title' | 'reading' | 'choice' | 'consequence' | 'retry' | 'end';

interface ReaderState {
  phase: Phase;
  sectionIndex: number;
  frameIndex: number;
  chosenOptionId: string | null;
  isTextComplete: boolean;
}

type ReaderAction =
  | { type: 'START' }
  | { type: 'TEXT_COMPLETE' }
  | { type: 'ADVANCE'; totalSections: number }
  | { type: 'CHOOSE'; optionId: string; isCorrect: boolean }
  | { type: 'NEXT_FRAME'; totalFrames: number }
  | { type: 'RETRY' };

const initialState: ReaderState = {
  phase: 'title',
  sectionIndex: 0,
  frameIndex: 0,
  chosenOptionId: null,
  isTextComplete: false,
};

/**
 * Pure reducer — given current state and an action, returns the next state.
 * All phase transition logic lives here so it can be reasoned about in isolation.
 */
function readerReducer(state: ReaderState, action: ReaderAction): ReaderState {
  switch (action.type) {
    case 'START':
      return { ...state, phase: 'reading', isTextComplete: false };

    case 'TEXT_COMPLETE':
      return { ...state, isTextComplete: true };

    case 'ADVANCE': {
      // Guard: clicking before the typewriter finishes is a no-op.
      if (!state.isTextComplete) return state;
      const nextIndex = state.sectionIndex + 1;
      if (nextIndex >= action.totalSections) {
        return { ...state, phase: 'end' };
      }
      return { ...state, sectionIndex: nextIndex, phase: 'reading', isTextComplete: false };
    }

    case 'CHOOSE':
      if (action.isCorrect) {
        return {
          ...state,
          sectionIndex: state.sectionIndex + 1,
          phase: 'reading',
          isTextComplete: false,
          chosenOptionId: null,
        };
      }
      // Store which option was picked so we can load its consequence frames.
      return {
        ...state,
        phase: 'consequence',
        chosenOptionId: action.optionId,
        frameIndex: 0,
      };

    case 'NEXT_FRAME':
      if (state.frameIndex + 1 >= action.totalFrames) {
        return { ...state, phase: 'retry' };
      }
      return { ...state, frameIndex: state.frameIndex + 1 };

    case 'RETRY':
      return { ...state, phase: 'choice', frameIndex: 0, chosenOptionId: null };

    default:
      return state;
  }
}

// ── Hook ───────────────────────────────────────────────────────────────────

/**
 * Drives the entire reader experience.
 *
 * Wraps the reducer in friendly named action functions and derives computed
 * values so the page component stays declarative and free of dispatch logic.
 *
 * @param sections - Ordered array of sections from the chapter API response.
 * @returns Current phase, current section/frame data, and action functions.
 */
export function useReaderState(sections: Section[]) {
  const [state, dispatch] = useReducer(readerReducer, initialState);

  const currentSection = sections[state.sectionIndex] ?? null;

  // The reducer tracks 'reading' as a generic "we're in content" phase.
  // Here we resolve it to 'choice' when the current section is a choice node.
  const phase: Phase = (() => {
    if (state.phase !== 'reading') return state.phase;
    if (currentSection?.type === 'choice') return 'choice';
    return 'reading';
  })();

  const chosenOption =
    currentSection?.choices[0]?.options.find(o => o.id === state.chosenOptionId) ?? null;

  const currentFrame = chosenOption?.consequence_frames[state.frameIndex] ?? null;

  return {
    phase,
    sectionIndex:   state.sectionIndex,
    frameIndex:     state.frameIndex,
    isTextComplete: state.isTextComplete,
    currentSection,
    currentFrame,
    chosenOption,

    /** Move from the title screen into the first section. */
    start: () => dispatch({ type: 'START' }),

    /** Called by the typewriter when it finishes printing. */
    completeText: () => dispatch({ type: 'TEXT_COMPLETE' }),

    /** Advance to the next section. No-op if the typewriter is still running. */
    advance: () => dispatch({ type: 'ADVANCE', totalSections: sections.length }),

    /** Correct choice → next section. Wrong choice → consequence frames. */
    choose: (optionId: string, isCorrect: boolean) =>
      dispatch({ type: 'CHOOSE', optionId, isCorrect }),

    /** Show the next consequence frame, or the retry screen if on the last one. */
    nextFrame: () => dispatch({
      type: 'NEXT_FRAME',
      totalFrames: chosenOption?.consequence_frames.length ?? 0,
    }),

    /** Go back to the choice so the user can try again. */
    retry: () => dispatch({ type: 'RETRY' }),
  };
}