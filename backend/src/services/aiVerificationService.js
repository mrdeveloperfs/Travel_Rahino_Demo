const axios = require('axios');

// تنظیمات APIهای هوش مصنوعی
const AI_CONFIG = {
  deepseek: {
    url: 'https://api.deepseek.com/v1/chat/completions',
    key: process.env.DEEPSEEK_API_KEY || 'YOUR_DEEPSEEK_API_KEY',
    model: 'deepseek-chat'
  },
  gemini: {
    url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
    key: process.env.GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY',
    model: 'gemini-pro'
  },
  backup: {
    url: 'https://api.openai.com/v1/chat/completions',
    key: process.env.BACKUP_API_KEY || 'YOUR_BACKUP_API_KEY',
    model: 'gpt-3.5-turbo'
  }
};

// تابع امتیازدهی به کاربر
async function verifyUserWithAI(userData) {
  const { email, phone, country, ip } = userData;
  
  const prompt = `
    You are an AI user verification system for a travel website.
    Analyze this user data and return a risk score between 0 and 100.
    100 = completely safe, 0 = high risk.
    
    User details:
    - Email: ${email}
    - Phone: ${phone}
    - Country: ${country || 'Unknown'}
    - IP: ${ip || 'Unknown'}
    
    Return ONLY a number between 0 and 100. No other text.
  `;

  const services = ['deepseek', 'gemini', 'backup'];
  
  for (const serviceName of services) {
    try {
      const config = AI_CONFIG[serviceName];
      if (!config) continue;

      let response;
      if (serviceName === 'gemini') {
        response = await axios.post(`${config.url}?key=${config.key}`, {
          contents: [{ parts: [{ text: prompt }] }]
        });
        const score = parseInt(response.data.candidates[0].content.parts[0].text);
        if (!isNaN(score)) return score;
      } else {
        response = await axios.post(config.url, {
          model: config.model,
          messages: [{ role: 'user', content: prompt }]
        }, {
          headers: { 'Authorization': `Bearer ${config.key}` }
        });
        const score = parseInt(response.data.choices[0].message.content);
        if (!isNaN(score)) return score;
      }
    } catch (error) {
      console.warn(`❌ خطا در سرویس ${serviceName}:`, error.message);
      continue;
    }
  }

  return 50;
}

// تابع اصلی تأیید خودکار
async function autoApproveUser(user) {
  const userData = {
    email: user.email,
    phone: user.phone,
    country: user.country || 'Unknown',
    ip: user.ip || 'Unknown'
  };

  const score = await verifyUserWithAI(userData);

  if (score >= 80) {
    user.isActive = true;
    user.status = 'approved';
    return { status: 'approved', message: 'کاربر با موفقیت تأیید شد.' };
  } else if (score >= 50) {
    user.isActive = null;
    user.status = 'pending';
    return { status: 'pending', message: 'کاربر نیاز به بررسی توسط مدیر دارد.' };
  } else {
    user.isActive = false;
    user.status = 'rejected';
    return { status: 'rejected', message: 'کاربر به دلیل ریسک بالا رد شد.' };
  }
}

module.exports = { autoApproveUser };