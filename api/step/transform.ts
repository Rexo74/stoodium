import { handleStepTransform, type ApiRequest, type ApiResponse } from '../_aiService.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleStepTransform(req, res);
}
