import EventEmitter from 'eventemitter3';
import type { PaperSubmission, PressureEventType, VerdictId } from '../types';

export interface DeskEvents {
  'paper:loaded': (paper: PaperSubmission, scannerLevel: number) => void;
  'verdict:stamped': (payload: { verdict: VerdictId; correct: boolean }) => void;
  'pressure:changed': (event: PressureEventType) => void;
  'scanner:pulse': () => void;
  'consultant:used': () => void;
  'power:update': (power: number) => void;
  'day:cleared': (day: number) => void;
}

export const deskEvents = new EventEmitter<DeskEvents>();
