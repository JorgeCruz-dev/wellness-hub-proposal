import { sessionHandlers } from './session';
import { dashboardHandlers } from './dashboard';
import { contentHandlers } from './content';
import { nutritionHandlers } from './nutrition';
import { exerciseHandlers } from './exercise';
import { meditationHandlers } from './meditation';
import { mentalHealthHandlers } from './mental-health';
import { financeHandlers } from './finance';

/** Every mocked endpoint. Section packages add theirs here as they are built. */
export const handlers = [
  ...sessionHandlers,
  ...dashboardHandlers,
  ...contentHandlers,
  ...nutritionHandlers,
  ...exerciseHandlers,
  ...meditationHandlers,
  ...mentalHealthHandlers,
  ...financeHandlers,
];
