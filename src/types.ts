export type GestureId =
  | 'open_palm'
  | 'peace'
  | 'finger_heart'
  | 'ily'
  | 'thumbs_up'
  | 'two_hand_heart';

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface GestureDefinition {
  id: GestureId;
  order: string;
  label: string;
  category: 'Single hand' | 'Two hands';
  hint: string;
  description: string;
  criteria: string[];
  /** Nominal confidence reported by the rule-based classifier. */
  confidence: number;
}

export interface DetectionFrame {
  gesture: GestureId | null;
  confidence: number;
  handsCount: number;
  anchor: { x: number; y: number } | null;
  landmarks: Point3D[][];
}

export type CameraFilter = 'natural' | 'warm_film' | 'mono';
