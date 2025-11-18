import { PredictionService } from '../../services/predictionService';
import { PrismaClient } from '@prisma/client';
import { ValidationError } from '@/shared/utils/AppError';

jest.mock('@/shared/utils/logger');

const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;

describe('PredictionService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserGameInfo', () => {
    it('should return user game info', async () => {
      const mockProgress = {
        id: BigInt(1),
        user_id: BigInt(1),
        current_streak: 5,
        best_streak: 10,
        total_predictions: 20,
        correct_predictions: 15,
        current_level_id: BigInt(1),
        updated_at: new Date(),
      };

      const mockLevel = {
        id: BigInt(1),
        level_number: 1,
        min_streak: 0,
        max_streak: 10,
      };

      mockPrisma.userPredictionProgress.findUnique.mockResolvedValue(mockProgress as any);
      mockPrisma.predictionLevel.findFirst.mockResolvedValue(mockLevel as any);

      const result = await PredictionService.getUserGameInfo(BigInt(1));

      expect(result).toBeDefined();
      expect(result).toHaveProperty('current_streak');
    });

    it('should return default game info if user has no progress', async () => {
      mockPrisma.userPredictionProgress.findUnique.mockResolvedValue(null);
      mockPrisma.predictionLevel.findFirst.mockResolvedValue({
        id: BigInt(1),
        level_number: 1,
      } as any);

      const result = await PredictionService.getUserGameInfo(BigInt(1));

      expect(result).toBeDefined();
    });
  });

  describe('createPrediction', () => {
    it('should create a prediction', async () => {
      const predictionData = {
        user_id: BigInt(1),
        prediction: 'up' as const,
      };

      mockPrisma.userPrediction.findUnique.mockResolvedValue(null);
      mockPrisma.userPrediction.create.mockResolvedValue({
        id: BigInt(1),
        user_id: BigInt(1),
        prediction: 'up',
        prediction_date: new Date(),
        is_correct: null,
        created_at: new Date(),
        updated_at: new Date(),
      } as any);
      mockPrisma.userPredictionProgress.upsert.mockResolvedValue({
        user_id: BigInt(1),
        total_predictions: 1,
        correct_predictions: 0,
        current_streak: 0,
        best_streak: 0,
        current_level_id: null,
        last_prediction_date: new Date(),
        monthly_correct: 0,
        created_at: new Date(),
        updated_at: new Date(),
      } as any);
      mockPrisma.userPrediction.count.mockResolvedValue(1);

      const result = await PredictionService.createPrediction(predictionData);

      expect(result).toBeDefined();
      expect(result).toHaveProperty('prediction');
      expect(result).toHaveProperty('stats');
    });
  });

  describe('getPredictionStats', () => {
    it('should return prediction stats', async () => {
      mockPrisma.userPrediction.count.mockResolvedValue(5);

      const result = await PredictionService.getPredictionStats(new Date());

      expect(result).toBeDefined();
      expect(result).toHaveProperty('total_predictions');
    });
  });

  describe('getUserMonthlyPredictions', () => {
    it('should return user monthly predictions', async () => {
      const mockPredictions = [
        {
          id: BigInt(1),
          user_id: BigInt(1),
          prediction: 'up',
          is_correct: true,
          prediction_date: new Date('2025-10-15'),
          created_at: new Date(),
        },
      ];

      mockPrisma.userPrediction.findMany.mockResolvedValue(mockPredictions as any);

      const result = await PredictionService.getUserMonthlyPredictions(BigInt(1), 2025, 10);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
