export const ART_IDS = [
  'contact-no',
  'contact-nf',
  'coil',
  'coil-set',
  'ton',
  'inductive',
  'photoelectric',
  'pushbutton',
  'estop',
  'motor',
  'valve',
  'tank',
  'traffic-light',
  'barrier',
  'grafcet-step',
  'pilot-light',
] as const;

export type ArtId = (typeof ART_IDS)[number];
