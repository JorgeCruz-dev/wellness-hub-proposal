import { sessionHandlers } from './session';
import { dashboardHandlers } from './dashboard';
import { contentHandlers } from './content';
import { nutritionHandlers } from './nutrition';

/** Every mocked endpoint. Section packages add theirs here as they are built. */
export const handlers = [...sessionHandlers, ...dashboardHandlers, ...contentHandlers, ...nutritionHandlers];
