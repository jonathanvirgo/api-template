import { AuthenticatedRequest } from '@/shared/types';

export class KamService {
  /**
   * Return decoded data attached to request by authenticateKam middleware
   */
  static getDecodedFromRequest(req: AuthenticatedRequest) {
    return req.user || null;
  }
}

export default KamService;
