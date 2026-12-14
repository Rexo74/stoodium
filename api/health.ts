import { handleHealth, type ApiRequest, type ApiResponse } from './_aiService';

export default function handler(req: ApiRequest, res: ApiResponse) {
  return handleHealth(req, res);
}
