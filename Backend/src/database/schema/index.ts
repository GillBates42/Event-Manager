import * as event from './event.schema';
import * as eventToParticipant from './event-to-participant.schema';
import * as eventToTag from './event-to-tag.schema';
import * as participant from './participant.schema';
import * as tag from './tag.schema';

export const databaseSchema = {
  ...event,
  ...tag,
  ...participant,
  ...eventToTag,
  ...eventToParticipant,
};
