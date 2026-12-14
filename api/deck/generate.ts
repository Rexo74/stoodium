import { handleDeckGenerate, type ApiRequest, type ApiResponse } from '../_aiService';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleDeckGenerate(req, res);
}
