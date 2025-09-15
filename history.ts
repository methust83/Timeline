import { TimelineCollection, EventType } from './types';
import { MediaType } from './types';

export const history: TimelineCollection[] = [
  {
    id: 'women-in-computing-and-space',
    title: 'Women in Computing & Space Exploration',
    events: [
      {
        id: '1',
        startDate: '1945-09-09',
        title: 'The First Computer Bug',
        description: "Grace Hopper recorded the first actual computer bug, a moth stuck in a relay of the Harvard Mark II computer. This event popularized the term 'debugging' for fixing computer problems.",
        eventType: EventType.Discovery,
        media: {
          type: MediaType.Image,
          url: 'https://picsum.photos/seed/computerbug/800/450',
          caption: 'A historical photo of the first computer bug report.',
        },
        overlay: {
          url: 'https://picsum.photos/seed/mapharvard/800/450',
          label: 'Map of Harvard University',
        },
      },
      {
        id: '2',
        startDate: '1952',
        title: 'Grace Hopper Invents the Compiler',
        description: "Grace Hopper created the first compiler, the A-0 System. This was a revolutionary step that paved the way for modern programming languages by allowing developers to write code in a more abstract, human-readable form.",
        eventType: EventType.Invention,
        media: {
          type: MediaType.Quote,
          url: '', // No URL for quote type
          caption: '"The most dangerous phrase in the language is, ‘We’ve always done it this way.’" - Grace Hopper',
        },
      },
      {
        id: '3',
        startDate: '1956',
        endDate: '1962',
        title: 'Contributions to Space Exploration',
        description: 'One of the first African-American women to earn a Ph.D in mathematics, Evelyn Boyd Granville focused on aeronautics and space during her career. In 1956, she worked with NASA and IBM on Project Mercury, the first manned space flight. She worked with NASA again a few years later on the Apollo Project.',
        eventType: EventType.Milestone,
        media: {
          type: MediaType.Video,
          url: 'https://player.vimeo.com/video/148751763?h=4385055940',
          caption: 'Project Mercury training footage (National Archives posted by Ira Gallen)',
        },
        overlay: {
          url: 'https://picsum.photos/seed/mapnasa/800/450',
          label: 'Project Mercury Facility Locations',
        },
      },
      {
        id: '4',
        startDate: '1965-06-01',
        title: 'The First PhD in Computer Science',
        description: "Sister Mary Kenneth Keller, an American Roman Catholic religious sister, educator, and pioneer in computer science, became the first person in the United States to earn a Ph.D. in computer science.",
        eventType: EventType.Milestone,
        media: {
          type: MediaType.Image,
          url: 'https://picsum.photos/seed/phd/800/450',
          caption: 'An illustrative photo representing early computer science education.',
        },
      },
        {
        id: '5',
        startDate: '1972',
        title: 'Karen Spärck Jones: IDF',
        description: 'Karen Spärck Jones, a British computer scientist, introduced the concept of inverse document frequency (IDF), a foundational principle of modern search engines like Google.',
        eventType: EventType.Invention,
        media: {
          type: MediaType.Text,
          url: '', // No URL for text type
          caption: 'Her work laid the groundwork for information retrieval systems.',
        },
      },
    ]
  }
];