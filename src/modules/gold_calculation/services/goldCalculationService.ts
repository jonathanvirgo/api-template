import { PrismaClient } from '@prisma/client';
import { NotFoundError, ValidationError } from '@/shared/utils/AppError';

const prisma = new PrismaClient();

export interface GoldCalculationInput {
  amount: number; // Số tiền mua vàng (VND)
  purchase_date: Date; // Ngày mua vàng
}

export interface GoldCalculationResult {
  purchase_info: {
    amount: number; // Số tiền mua
    purchase_date: string; // Ngày mua
    buy_price: number; // Giá mua ngày đó
    gold_quantity: number; // Số chỉ vàng mua được
  };
  current_info: {
    current_date: string; // Ngày hiện tại
    sell_price: number; // Giá bán hiện tại (cell trong DB)
    total_value: number; // Tổng giá trị hiện tại
  };
  profit: {
    amount: number; // Số tiền lãi (VND)
    percentage: number; // % lãi
  };
}

export interface MonthlyAccumulationInput {
  monthly_amount: number; // Số tiền mua vàng hàng tháng (VND)
  start_date: Date; // Ngày bắt đầu
}

export interface MonthlyPurchaseDetail {
  month: string; // Tháng mua (YYYY-MM)
  purchase_date: string; // Ngày mua trong tháng
  amount: number; // Số tiền mua
  buy_price: number; // Giá mua vàng
  gold_quantity: number; // Số chỉ vàng mua được
}

export interface MonthlyAccumulationResult {
  start_date: string; // Ngày bắt đầu
  monthly_amount: number; // Số tiền mua hàng tháng
  total_months: number; // Tổng số tháng đã mua
  total_invested: number; // Tổng số tiền đã đầu tư
  total_gold_quantity: number; // Tổng số vàng tích lũy (chỉ)
  current_gold_price: number; // Giá vàng hiện tại
  current_total_value: number; // Tổng giá trị hiện tại
  profit: {
    amount: number; // Số tiền lãi (VND)
    percentage: number; // % lãi
  };
  monthly_purchases: MonthlyPurchaseDetail[]; // Chi tiết từng tháng
}

export class GoldCalculationService {
  /**
   * Tính giá trị vàng hiện tại (sử dụng bảng prices_gold)
   */
  static async calculateGoldValue(input: GoldCalculationInput): Promise<GoldCalculationResult> {
    const { amount, purchase_date } = input;

    if (amount <= 0) {
      throw new ValidationError('Số tiền mua vàng phải lớn hơn 0');
    }

    // Lấy giá vàng ngày mua
    const purchasePrice = await prisma.pricesGold.findFirst({
      where: {
        date: purchase_date,
      },
    });

    if (!purchasePrice) {
      throw new NotFoundError(`Không tìm thấy giá vàng cho ngày ${purchase_date.toISOString().split('T')[0]}`);
    }

    // Tính số chỉ vàng mua được
    // 1 chỉ = 3.75 gram, giá theo chỉ
    const goldQuantity = amount / purchasePrice.cell;

    // Lấy giá vàng hiện tại (ngày gần nhất)
    const currentPrice = await prisma.pricesGold.findFirst({
      where: {
        date: {
          lte: new Date(),
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    if (!currentPrice) {
      throw new NotFoundError('Không tìm thấy giá vàng hiện tại');
    }

    // Tính tổng giá trị hiện tại (sử dụng buy - giá mua vào)
    const totalValue = goldQuantity * currentPrice.buy;

    // Tính lãi
    const profitAmount = totalValue - amount;
    const profitPercentage = (profitAmount / amount) * 100;

    return {
      purchase_info: {
        amount,
        purchase_date: purchase_date.toISOString().split('T')[0]!,
        buy_price: purchasePrice.cell,
        gold_quantity: goldQuantity,
      },
      current_info: {
        current_date: currentPrice.date.toISOString().split('T')[0]!,
        sell_price: currentPrice.buy,
        total_value: totalValue,
      },
      profit: {
        amount: profitAmount,
        percentage: profitPercentage
      },
    };
  }

  /**
   * Lấy giá vàng hôm nay (sử dụng bảng prices_gold)
   */
  static async getTodayGoldPrices() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Lấy giá vàng hôm nay
    let price = await prisma.pricesGold.findFirst({
      where: {
        date: today,
      },
    });

    // Nếu không có giá hôm nay, lấy giá gần nhất
    if (!price) {
      price = await prisma.pricesGold.findFirst({
        where: {
          date: {
            lte: today,
          },
        },
        orderBy: {
          date: 'desc',
        },
      });
    }

    if (!price) {
      return [];
    }

    return [
      {
        date: price.date.toISOString().split('T')[0],
        buy_price: price.buy,
        sell_price: price.cell,
        status: price.status,
        change: price.change,
      },
    ];
  }

  /**
   * Lấy lịch sử giá vàng (sử dụng bảng prices_gold)
   */
  static async getGoldPriceHistory(from_date?: Date, to_date?: Date) {
    const where: any = {};

    if (from_date || to_date) {
      where.date = {};
      if (from_date) where.date.gte = from_date;
      if (to_date) where.date.lte = to_date;
    }

    const prices = await prisma.pricesGold.findMany({
      where,
      orderBy: {
        date: 'desc',
      },
      take: 100, // Giới hạn 100 bản ghi
    });

    return prices.map((price: any) => ({
      date: price.date.toISOString().split('T')[0],
      buy_price: price.buy,
      sell_price: price.cell,
      status: price.status,
    }));
  }

  /**
   * Cập nhật trạng thái thay đổi giá vàng (up/down/none) cho tất cả các ngày
   * So sánh với ngày liền kề trước đó
   */
  static async updateGoldPriceChanges() {
    // Lấy tất cả giá vàng, sắp xếp theo ngày tăng dần
    const allPrices = await prisma.pricesGold.findMany({
      orderBy: {
        date: 'asc',
      },
    });

    if (allPrices.length === 0) {
      return {
        success: true,
        message: 'Không có dữ liệu giá vàng để cập nhật',
        updated_count: 0,
      };
    }

    let updatedCount = 0;

    for (let i = 0; i < allPrices.length; i++) {
      const currentPrice = allPrices[i];
      if (!currentPrice) continue;

      let changeStatus = 'none';

      if (i > 0) {
        // Có ngày trước đó, so sánh giá
        const previousPrice = allPrices[i - 1];
        if (!previousPrice) continue;
        
        // So sánh giá bán (cell)
        if (currentPrice.cell > previousPrice.cell) {
          changeStatus = 'up';
        } else if (currentPrice.cell < previousPrice.cell) {
          changeStatus = 'down';
        } else {
          changeStatus = 'none';
        }
      } else {
        // Ngày đầu tiên, không có gì để so sánh
        changeStatus = 'none';
      }

      // Cập nhật trạng thái thay đổi
      const currentChange = (currentPrice as any).change;
      if (currentChange !== changeStatus) {
        await prisma.pricesGold.update({
          where: { id: currentPrice.id },
          data: { change: changeStatus } as any,
        });
        updatedCount++;
      }
    }

    return {
      success: true,
      message: `Đã cập nhật trạng thái thay đổi giá vàng thành công`,
      total_records: allPrices.length,
      updated_count: updatedCount,
    };
  }

  /**
   * Tính tích lũy vàng theo tháng
   * Mỗi tháng mua một số tiền cố định, tính tổng vàng tích lũy và giá trị hiện tại
   */
  static async calculateMonthlyAccumulation(input: MonthlyAccumulationInput): Promise<MonthlyAccumulationResult> {
    const { monthly_amount, start_date } = input;

    if (monthly_amount <= 0) {
      throw new ValidationError('Số tiền mua vàng hàng tháng phải lớn hơn 0');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start_date > today) {
      throw new ValidationError('Ngày bắt đầu không được là ngày tương lai');
    }

    // Lấy giá vàng hiện tại
    const currentPrice = await prisma.pricesGold.findFirst({
      where: {
        date: {
          lte: today,
        },
      },
      orderBy: {
        date: 'desc',
      },
    });

    if (!currentPrice) {
      throw new NotFoundError('Không tìm thấy giá vàng hiện tại');
    }

    const monthlyPurchases: MonthlyPurchaseDetail[] = [];
    let totalGoldQuantity = 0;
    let totalInvested = 0;

    // Tính từng tháng từ start_date đến hiện tại
    const currentDate = new Date(start_date);
    currentDate.setHours(0, 0, 0, 0);

    while (currentDate <= today) {
      // Tìm giá vàng gần nhất với ngày mua (ngày đầu tháng hoặc ngày gần nhất có dữ liệu)
      const purchasePrice = await prisma.pricesGold.findFirst({
        where: {
          date: {
            lte: currentDate,
          },
        },
        orderBy: {
          date: 'desc',
        },
      });

      if (purchasePrice) {
        // Tính số chỉ vàng mua được trong tháng này
        const goldQuantity = monthly_amount / purchasePrice.cell;
        totalGoldQuantity += goldQuantity;
        totalInvested += monthly_amount;

        monthlyPurchases.push({
          month: `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`,
          purchase_date: purchasePrice.date.toISOString().split('T')[0]!,
          amount: monthly_amount,
          buy_price: purchasePrice.cell,
          gold_quantity: goldQuantity
        });
      }

      // Chuyển sang tháng tiếp theo
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    // Tính tổng giá trị hiện tại
    const currentTotalValue = totalGoldQuantity * currentPrice.buy;
    const profitAmount = currentTotalValue - totalInvested;
    const profitPercentage = totalInvested > 0 ? (profitAmount / totalInvested) * 100 : 0;

    return {
      start_date: start_date.toISOString().split('T')[0]!,
      monthly_amount,
      total_months: monthlyPurchases.length,
      total_invested: totalInvested,
      total_gold_quantity: totalGoldQuantity,
      current_gold_price: currentPrice.buy,
      current_total_value: currentTotalValue,
      profit: {
        amount: profitAmount,
        percentage: profitPercentage,
      },
      monthly_purchases: monthlyPurchases,
    };  
  }
}

