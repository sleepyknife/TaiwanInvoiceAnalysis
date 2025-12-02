/**
 * Categorizes the store (Channel) and items (Content).
 */

// Simple keyword matching for stores
const CHANNEL_RULES = [
  { category: '超商', keywords: ['7-ELEVEN', '統一超商', '全家', '萊爾富', 'OK超商', '便利商店'] },
  { category: '超市/量販', keywords: ['全聯', '家樂福', '大潤發', '好市多', 'Costco', '愛買', '美廉社'] },
  { category: '交通', keywords: ['加油', '中油', '台亞', '全國加油站', '客運', '台鐵', '高鐵', '捷運', '悠遊卡', '一卡通', '停車'] },
  { category: '餐飲', keywords: ['餐', '飲', '茶', '咖啡', '星巴克', '路易莎', '麥當勞', '肯德基', '摩斯', '必勝客', '達美樂', '豆漿', '早餐', '麵', '飯'] },
  { category: '網購', keywords: ['蝦皮', 'PChome', 'MOMO', '博客來', 'Amazon', 'Google', 'Apple'] },
];

// Simple keyword matching for items
const CONTENT_RULES = [
  { category: '飲料', keywords: ['茶', '咖啡', '拿鐵', '奶', '水', '飲', '汁', '可樂', '汽水', '湯', '酒'] },
  { category: '食物', keywords: ['飯', '麵', '堡', '蛋', '肉', '菜', '魚', '餅', '糖', '巧克力', '便當', '三明治', '吐司', '熱狗', '雞', '牛', '豬'] },
  { category: '日用品', keywords: ['紙', '皂', '洗', '刷', '袋', '電池', '藥', '衛生'] },
  { category: '交通', keywords: ['油', '停車', '票', '車資'] },
];

export const categorizeInvoice = (invoices) => {
  return invoices.map(invoice => {
    // Determine Channel
    let channel = '其他';
    for (const rule of CHANNEL_RULES) {
      if (rule.keywords.some(k => invoice.storeName.includes(k))) {
        channel = rule.category;
        break;
      }
    }

    // Determine Content (for each detail item)
    const categorizedDetails = invoice.details.map(detail => {
      let category = '其他';
      for (const rule of CONTENT_RULES) {
        if (rule.keywords.some(k => detail.itemName.includes(k))) {
          category = rule.category;
          break;
        }
      }
      return { ...detail, category };
    });

    return { ...invoice, channel, details: categorizedDetails };
  });
};

export const aggregateData = (categorizedInvoices) => {
  const channelData = {};
  const categoryData = {};
  const dailyData = {};

  categorizedInvoices.forEach(inv => {
    // Channel Aggregation
    if (!channelData[inv.channel]) channelData[inv.channel] = 0;
    channelData[inv.channel] += inv.amount;

    // Daily Aggregation
    // Date format is YYYYMMDD
    const dateStr = `${inv.date.substring(0, 4)}-${inv.date.substring(4, 6)}-${inv.date.substring(6, 8)}`;
    if (!dailyData[dateStr]) dailyData[dateStr] = 0;
    dailyData[dateStr] += inv.amount;

    // Category Aggregation (based on details)
    inv.details.forEach(det => {
      if (!categoryData[det.category]) categoryData[det.category] = 0;
      categoryData[det.category] += det.amount;
    });
  });

  return {
    byChannel: Object.entries(channelData).map(([name, value]) => ({ name, value })),
    byCategory: Object.entries(categoryData).map(([name, value]) => ({ name, value })),
    byDate: Object.entries(dailyData)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, amount]) => ({ date, amount })),
  };
};
