// FIX: Removed a self-referential import of `EventType` that was causing declaration errors.
export enum EventType {
  Discovery = 'DISCOVERY',
  Invention = 'INVENTION',
  Conflict = 'CONFLICT',
  Milestone = 'MILESTONE',
  SocialMovement = 'SOCIAL_MOVEMENT',
  EconomicEvent = 'ECONOMIC_EVENT',
}

export enum MediaType {
  Video = 'VIDEO',
  Image = 'IMAGE',
  Quote = 'QUOTE',
  Text = 'TEXT',
}

export interface TimelineEvent {
  id: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  title: string;
  description: string;
  eventType: EventType;
  media: {
    type: MediaType;
    url: string; 
    caption: string;
  };
  overlay?: {
    url: string;
    label: string;
  };
}

export interface TimelineCollection {
  id: string;
  title: string;
  events: TimelineEvent[];
}