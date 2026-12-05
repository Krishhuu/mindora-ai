import type { IncomingMessage, ServerResponse } from 'node:http';
import { createRequestHandler, type ServerDependencies } from '../../../server/app.ts';

export function createVercelTutorHandler(deps: ServerDependencies = {}) {
  const handleRequest = createRequestHandler(deps);

  return async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
    if (!req.url || !req.url.startsWith('/api/v1/tutor/binary-search')) {
      req.url = '/api/v1/tutor/binary-search';
    }
    await handleRequest(req, res);
  };
}

export default createVercelTutorHandler();
