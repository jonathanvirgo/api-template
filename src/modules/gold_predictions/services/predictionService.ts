import { PrismaClient } from '@prisma/client';
import { ValidationError, NotFoundError } from '@/shared/utils/AppError';
import { getGMT7Tomorrow, getGMT7Date, getTodayDateRange } from '@/shared/utils/timezone';
import axios from 'axios';

const prisma = new PrismaClient();
// const prisma = new PrismaClient({ log: ['query', 'info', 'warn', 'error'],});

// prisma.$on('query', (e) => {
//       // Parse params từ string sang array
//       const params = JSON.parse(e.params)
      
//       // Replace ? bằng giá trị thực
//       let queryWithParams = e.query
//       params.forEach((param: any) => {
//         queryWithParams = queryWithParams.replace('?', `'${param}'`)
//       })
      
//       console.log('Full Query:', queryWithParams)
//       console.log('Duration:', e.duration + 'ms')
//       console.log('---')
//     })
export interface CreatePredictionInput {
  user_id: bigint;
  prediction: 'up' | 'down'; // Dự đoán tăng hay giảm
  device_info?: {
    ip?: string;
    user_agent?: string;
  };
}

export interface PredictionStats {
  total_up_percentage: number;
  total_down_percentage: number;
  total_predictions: number;
}

export interface UpdateGoldPriceInput {
  date: string; // YYYY-MM-DD format
  buy: number;
  cell: number;
  status: number;
  change?: string;
}

export interface UpdateResult {
  gold_price: any;
  updated_predictions: number;
  awarded_users: Array<{
    user_id: bigint;
    level_name: string;
    prize_name: string;
  }>;
}

export class PredictionService {
   /**
   * Tạo dự đoán mới
   */
  static async createPrediction(input: CreatePredictionInput): Promise<{ prediction: any; stats: PredictionStats }> {
    const { user_id, prediction } = input;

    // Ngày dự đoán là ngày mai (GMT+7)
    // const tomorrow = getGMT7Tomorrow();
    // Ngày dự đoán là hôm nay (GMT+7)
    const tomorrow = getGMT7Date();
    
    // Kiểm tra xem user đã dự đoán cho ngày hôm nay chưa
    const hasPrediction = await this.checkIfPredictionExists(user_id.toString());
    if (hasPrediction.prediction) {
      throw new ValidationError('Bạn đã dự đoán hôm nay rồi');
    }
    
    // Tạo dự đoán mới
    let newPrediction;
    try {
      newPrediction = await prisma.userPrediction.create({
        data: {
          user_id,
          prediction_date: tomorrow,
          prediction,
        },
      });
    } catch (error: any) {
      // Xử lý lỗi unique constraint (race condition)
      if (error.code === 'P2002' && error.meta?.target?.includes('user_id_prediction_date')) {
        throw new ValidationError('Bạn đã dự đoán hôm nay rồi');
      }
      throw error;
    }

    // Cập nhật hoặc tạo progress
    await prisma.userPredictionProgress.upsert({
      where: { user_id },
      create: {
        user_id,
        total_predictions: 1,
        last_prediction_date: tomorrow,
      },
      update: {
        total_predictions: {
          increment: 1,
        },
        last_prediction_date: tomorrow,
      },
    });

    // Lấy thống kê (tính từ user_predictions)
    const stats = await this.getPredictionStats(tomorrow);

    return {
      prediction: {
        id: newPrediction.id,
        prediction_date: newPrediction.prediction_date.toISOString().split('T')[0],
        prediction: newPrediction.prediction,
        created_at: newPrediction.created_at,
      },
      stats,
    };
  }

  /**
   * Lấy thống kê dự đoán cho một ngày (tính từ user_predictions)
   */
  static async getPredictionStats(date: Date): Promise<PredictionStats> {
    // Ngày dự đoán là ngày hôm nay (GMT+7)
    const tomorrow = getGMT7Date();
     // Lấy khoảng thời gian của ngày hôm nay để so sánh
    const { start: todayStart, end: todayEnd } = getTodayDateRange(tomorrow);
    // Đếm số người dự đoán tăng
    const totalUp = await prisma.userPrediction.count({
      where: {
        prediction_date: {
          gte: todayStart,
          lt: todayEnd,
        },
        prediction: 'up',
      },
    });

    // Đếm số người dự đoán giảm
    const totalDown = await prisma.userPrediction.count({
      where: {
        prediction_date: {
          gte: todayStart,
          lt: todayEnd,
        },
        prediction: 'down',
      },
    });

    const total = totalUp + totalDown;

    return {
      total_up_percentage: total > 0 ? Math.round((totalUp / total) * 10000) / 100 : 0,
      total_down_percentage: total > 0 ? Math.round((totalDown / total) * 10000) / 100 : 0,
      total_predictions: total,
    };
  }

  /**
   * Lấy thông tin game của user
   */
  static async getUserGameInfo(user_id: bigint) {
    const progress = await prisma.userPredictionProgress.findUnique({
      where: { user_id },
    });

    if (!progress) {
      return {
        current_level: null,
        next_level: await this.getNextLevel(0),
        current_streak: 0,
        best_streak: 0,
        total_predictions: 0,
        correct_predictions: 0,
        monthly_correct: 0,
        accuracy_rate: 0,
        rank: null,
      };
    }

    let userRank = null;
    if (progress.total_predictions > 0) {
      const rankData: { rank: bigint }[] = await prisma.$queryRaw`
        SELECT rank FROM (
          SELECT 
            user_id,
            @row_number := @row_number + 1 AS rank
          FROM user_prediction_progress, (SELECT @row_number := 0) AS init
          WHERE total_predictions > 0
          ORDER BY best_streak DESC, correct_predictions DESC
        ) AS ranked_users
        WHERE user_id = ${user_id}
      `;

      if (rankData && rankData.length > 0 && rankData[0]) {
        userRank = Number(rankData[0].rank);
      }
    }

    const currentLevel = progress.current_level_id
      ? await prisma.predictionLevel.findUnique({
          where: { id: progress.current_level_id },
        })
      : null;

    const nextLevel = await this.getNextLevel(progress.current_streak);

    const accuracyRate =
      progress.total_predictions > 0
        ? Math.round((progress.correct_predictions / progress.total_predictions) * 10000) / 100
        : 0;

    return {
      current_level: currentLevel
        ? {
            id: currentLevel.id,
            name: currentLevel.name,
            required_streak_days: currentLevel.required_streak_days,
            icon: currentLevel.icon,
          }
        : null,
      next_level: nextLevel,
      current_streak: progress.current_streak,
      best_streak: progress.best_streak,
      total_predictions: progress.total_predictions,
      correct_predictions: progress.correct_predictions,
      monthly_correct: progress.monthly_correct,
      accuracy_rate: accuracyRate,
      rank: userRank,
    };
  }

  /**
   * Lấy level tiếp theo dựa trên streak hiện tại
   */
  private static async getNextLevel(currentStreak: number) {
    const nextLevel = await prisma.predictionLevel.findFirst({
      where: {
        required_streak_days: {
          gt: currentStreak,
        },
        active: 1,
      },
      orderBy: {
        required_streak_days: 'asc',
      },
    });

    if (!nextLevel) return null;

    return {
      id: nextLevel.id,
      name: nextLevel.name,
      required_streak_days: nextLevel.required_streak_days,
      icon: nextLevel.icon,
      days_remaining: nextLevel.required_streak_days - currentStreak,
    };
  }

  /**
   * Lấy lịch sử dự đoán của user trong tháng
   */
  static async getUserMonthlyPredictions(user_id: bigint, year: number, month: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const predictions = await prisma.userPrediction.findMany({
      where: {
        user_id,
        prediction_date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        prediction_date: 'asc',
      },
    });

    return predictions.map((pred: any) => {
      const dateStr = pred.prediction_date.toISOString().split('T')[0]!;

      return {
        date: dateStr,
        prediction: pred.prediction,
        actual_result: pred.actual_result,
        is_correct: pred.is_correct,
        gold_trend: pred.actual_result, // Giá vàng tăng hay giảm (lấy từ actual_result)
      };
    });
  }

  /**
   * Lấy bảng xếp hạng
   */
  static async getLeaderboard(limit: number = 100) {
    const topUsers = await prisma.userPredictionProgress.findMany({
      where: {
        total_predictions: {
          gt: 0,
        },
      },
      orderBy: [
        { best_streak: 'desc' },
        { correct_predictions: 'desc' },
      ],
      take: limit,
    });
    const formattedUsers = topUsers.map(user => 
      JSON.parse(
        JSON.stringify(user, (key, value) =>
          typeof value === 'bigint' ? Number(value) : value
        )
      )
    );

    const userIds = formattedUsers.map((user) => user.user_id);
    let userInfoMap = new Map();

    try {
      const userInfoResponse = await axios.post(
        `${process.env.KAM_API_URL}/user/get-info-by-ids`,
        { userIds, client_id: process.env.KAM_API_CLIENT_ID, client_secrect_key: process.env.KAM_API_SECRET_KEY },
        {
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          },
        }
      );
      if (userInfoResponse.data && userInfoResponse.data.data) {
        userInfoMap = new Map(
          userInfoResponse.data.data.map((user: any) => [user.id, {name: user.name, avatar:user.avatar}])
        );
      }
    } catch (error) {
      console.error('Error fetching user info:', error);
      // aPI lỗi không trả về lỗi, chỉ log và trả về thông tin cơ bản
    }

    return topUsers.map((progress: any, index: number) => {
      const userInfo = userInfoMap.get(String(progress.user_id));
      return {
        rank: index + 1,
        user_id: progress.user_id,
        best_streak: progress.best_streak,
        current_streak: progress.current_streak,
        total_predictions: progress.total_predictions,
        correct_predictions: progress.correct_predictions,
        accuracy_rate:
          progress.total_predictions > 0
            ? Math.round(
                (progress.correct_predictions / progress.total_predictions) * 10000
              ) / 100
            : 0,
        current_level_id: progress.current_level_id,
        ...(userInfo || {}),
      };
    });
  }

  /**
   * Lấy kho quà của user
   */
  static async getUserRewards(user_id: bigint) {
    const prizes = await prisma.userPrize.findMany({
      where: { user_id },
      include: {
        prize: true,
      },
      orderBy: {
        received_at: 'desc',
      },
    });

    return prizes.map((up: any) => ({
      id: up.id,
      prize_id: up.prize_id,
      prize_name: up.prize.name,
      prize_description: up.prize.description,
      prize_image: up.prize.image,
      prize_type: up.prize.type,
      prize_value: up.prize.value,
      received_at: up.received_at,
      is_claimed: up.is_claimed,
      claimed_at: up.claimed_at,
    }));
  }

    /**
   * Nhập giá vàng ngày hôm nay và cập nhật kết quả dự đoán
   */
  static async updateGoldPrice(input: UpdateGoldPriceInput): Promise<UpdateResult> {
    const { date, buy, cell, status, change } = input;

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      throw new ValidationError('Định dạng ngày không hợp lệ. Sử dụng YYYY-MM-DD');
    }

    const priceDate = new Date(date);
    priceDate.setHours(0, 0, 0, 0);
    const today = getGMT7Date();
    today.setHours(0, 0, 0, 0);

    // Kiểm tra xem có giá vàng của ngày hôm trước không
    const yesterday = new Date(priceDate);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const priceDateTomorow = new Date(priceDate);
    priceDateTomorow.setDate(priceDateTomorow.getDate() + 1);
    const yesterdayPrice = await prisma.pricesGold.findFirst({
      where: {
        date: {
          gte: yesterday,
          lte: priceDate,
        },
      },
      orderBy: {
        update_at: 'desc',
      },
    });

    // Xác định giá vàng tăng hay giảm
    let actualResult: 'up' | 'down' | null = null;
    if (yesterdayPrice) {
      // So sánh giá bán (cell)
      if (cell > yesterdayPrice.cell) {
        actualResult = 'up';
      } else if (cell < yesterdayPrice.cell) {
        actualResult = 'down';
      }
    }else{
      throw new ValidationError('Chưa cập nhật giá vàng hôm trước! Vui lòng cập nhật giá vầng hôm trước trước.');
    }

    // Lưu hoặc cập nhật giá vàng
    const existingPrice = await prisma.pricesGold.findFirst({
      where: { date: { gte: priceDate, lte: priceDateTomorow } },
    });

    let goldPrice;
    if (existingPrice) {
      goldPrice = await prisma.pricesGold.update({
        where: { id: existingPrice.id },
        data: {
          buy,
          cell,
          status,
          change: change || undefined,
          update_at: getGMT7Date(),
        },
      });
    } else {
      goldPrice = await prisma.pricesGold.create({
        data: {
          date: priceDate,
          buy,
          cell,
          status,
          change: change || undefined,
          update_at: getGMT7Date(),
        },
      });
    }

    // Nếu không xác định được kết quả, return sớm
    if (!actualResult) {
      return {
        gold_price: goldPrice,
        updated_predictions: 0,
        awarded_users: [],
      };
    }
    
    // Cập nhật kết quả dự đoán của users cho ngày này
    const predictions = await prisma.userPrediction.findMany({
      where: {
        prediction_date: {
          gte: priceDate,
          lte: priceDateTomorow,
        },
        actual_result: null, // Chỉ cập nhật những dự đoán chưa có kết quả
      },
    });

    const awardedUsers: Array<{
      user_id: bigint;
      level_name: string;
      prize_name: string;
    }> = [];

    // Cập nhật từng dự đoán và progress
    for (const prediction of predictions) {
      const isCorrect = prediction.prediction === actualResult ? 1 : 0;

      // Cập nhật kết quả dự đoán
      await prisma.userPrediction.update({
        where: { id: prediction.id },
        data: {
          actual_result: actualResult,
          is_correct: isCorrect,
        },
      });

      // Lấy progress hiện tại
      const progress = await prisma.userPredictionProgress.findUnique({
        where: { user_id: prediction.user_id },
      });

      if (!progress) continue;

      let newStreak = progress.current_streak;
      let newBestStreak = progress.best_streak;

      if (isCorrect === 1) {
        // Dự đoán đúng: tăng streak
        newStreak = progress.current_streak + 1;
        newBestStreak = Math.max(newBestStreak, newStreak);

        // Cập nhật progress
        await prisma.userPredictionProgress.update({
          where: { user_id: prediction.user_id },
          data: {
            current_streak: newStreak,
            best_streak: newBestStreak,
            correct_predictions: {
              increment: 1,
            },
            monthly_correct: {
              increment: 1,
            },
          },
        });

        // Kiểm tra xem có đạt mốc nào không (3, 6, 9 ngày)
        const milestones = [3, 6, 9];
        if (milestones.includes(newStreak)) {
          // Tìm level tương ứng
          const level = await prisma.predictionLevel.findFirst({
            where: {
              required_streak_days: newStreak,
              active: 1,
            },
          });

          if (level) {
            // Cập nhật level của user
            await prisma.userPredictionProgress.update({
              where: { user_id: prediction.user_id },
              data: {
                current_level_id: level.id,
              },
            });

            // Tìm prize cho level này
            const prize = await prisma.prize.findFirst({
              where: {
                level_id: level.id,
                active: 1,
                remaining_quantity: {
                  gt: 0,
                },
              },
              orderBy: {
                win_rate: 'desc', // Ưu tiên prize có win_rate cao
              },
            });

            if (prize) {
              // Random để xem user có trúng không (dựa vào win_rate)
              const randomValue = Math.random() * 100;
              const winRate = Number(prize.win_rate);

              if (randomValue <= winRate) {
                // User trúng thưởng
                await prisma.userPrize.create({
                  data: {
                    user_id: prediction.user_id,
                    prize_id: prize.id,
                    received_at: getGMT7Date(),
                    is_claimed: 0,
                  },
                });

                // Giảm số lượng prize
                await prisma.prize.update({
                  where: { id: prize.id },
                  data: {
                    remaining_quantity: {
                      decrement: 1,
                    },
                  },
                });

                awardedUsers.push({
                  user_id: prediction.user_id,
                  level_name: level.name,
                  prize_name: prize.name,
                });
              }
            }
          }
        }
      } else {
        // Dự đoán sai: reset streak
        await prisma.userPredictionProgress.update({
          where: { user_id: prediction.user_id },
          data: {
            current_streak: 0,
          },
        });
      }
    }

    return {
      gold_price: goldPrice,
      updated_predictions: predictions.length,
      awarded_users: awardedUsers,
    };
  }
  
  /**
   * Kiểm tra xem user đã dự đoán ngày hôm nay hay chưa
   */
  static async checkIfPredictionExists(user_id: string): Promise<{ prediction: { id: bigint; user_id: bigint; prediction_date: Date; prediction: string; created_at: Date;} | null; stats: PredictionStats }> {
    // Convert to bigint - handle string, number, and bigint types
    const userId: bigint = BigInt(user_id);
     // Ngày dự đoán là hôm nay (GMT+7)
    const tomorrow = getGMT7Date();
    // Lấy khoảng thời gian của ngày hôm nay để so sánh
    const { start: todayStart, end: todayEnd } = getTodayDateRange(tomorrow);
    
    // Truy vấn chi tiết để kiểm tra - so sánh trong khoảng từ đầu ngày đến đầu ngày mai
    const query = {
      user_id: userId,
      prediction_date: {
        gte: todayStart,
        lt: todayEnd,
      },
    };
    
    // Use findFirst instead of findUnique for more flexible querying
    const prediction = await prisma.userPrediction.findFirst({
      where: query,
    });
    
    const stats = await this.getPredictionStats(tomorrow);

    return {
      prediction: prediction,
      stats
    }
  }
}
