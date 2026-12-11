const Ticket = require('../models/Ticket');
const User = require('../models/User');

// =====================================================
// دریافت تیکت‌ها
// - ادمین: همه تیکت‌ها
// - کاربر: فقط تیکت‌های خودش
// =====================================================
exports.getTickets = async (req, res) => {
  try {
    let where = {};
    
    // اگر ادمین نیست، فقط تیکت‌های خودش
    if (req.user.role !== 'admin') {
      where.userId = req.user.id;
    }
    
    const tickets = await Ticket.findAll({
      where,
      include: [{
        model: User,
        attributes: ['id', 'fullName', 'email']
      }],
      order: [['createdAt', 'DESC']]
    });
    
    res.json(tickets);
  } catch (error) {
    console.error('getTickets error:', error);
    res.status(500).json({ message: 'خطا در دریافت تیکت‌ها' });
  }
};


// =====================================================
// دریافت یک تیکت خاص
// =====================================================
exports.getTicketById = async (req, res) => {
  try {
    const where = { id: req.params.id };
    
    // اگر کاربر عادی است، فقط تیکت خودش
    if (req.user.role !== 'admin') {
      where.userId = req.user.id;
    }
    
    const ticket = await Ticket.findOne({
      where,
      include: [{
        model: User,
        attributes: ['id', 'fullName', 'email']
      }]
    });
    
    if (!ticket) {
      return res.status(404).json({ message: 'تیکت یافت نشد' });
    }
    
    res.json(ticket);
  } catch (error) {
    console.error('getTicketById error:', error);
    res.status(500).json({ message: 'خطا در دریافت تیکت' });
  }
};


// =====================================================
// ایجاد تیکت جدید
// =====================================================
exports.createTicket = async (req, res) => {
  try {
    const { subject, priority, message } = req.body;
    
    if (!subject || !message) {
      return res.status(400).json({ message: 'موضوع و متن پیام الزامی است' });
    }
    
    const ticket = await Ticket.create({
      subject,
      priority: priority || 'medium',
      message,
      userId: req.user.id,
      status: 'open'
    });
    
    res.status(201).json(ticket);
  } catch (error) {
    console.error('createTicket error:', error);
    res.status(500).json({ message: 'خطا در ایجاد تیکت' });
  }
};


// =====================================================
// پاسخ ادمین
// =====================================================
exports.replyAdmin = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({ message: 'تیکت یافت نشد' });
    }
    
    // ذخیره پاسخ
    ticket.adminReply = req.body.reply;
    
    // تغییر وضعیت اگر باز بود
    if (ticket.status === 'open') {
      ticket.status = 'in-progress';
    }
    
    await ticket.save();
    
    // برگرداندن تیکت کامل با اطلاعات کاربر
    const fullTicket = await Ticket.findByPk(ticket.id, {
      include: [{
        model: User,
        attributes: ['id', 'fullName', 'email']
      }]
    });
    
    res.json({ 
      message: 'پاسخ ثبت شد', 
      ticket: fullTicket 
    });
  } catch (error) {
    console.error('replyAdmin error:', error);
    res.status(500).json({ message: 'خطا در ثبت پاسخ' });
  }
};


// =====================================================
// تغییر وضعیت
// =====================================================
exports.updateStatus = async (req, res) => {
  try {
    const ticket = await Ticket.findByPk(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({ message: 'تیکت یافت نشد' });
    }
    
    ticket.status = req.body.status;
    await ticket.save();
    
    const fullTicket = await Ticket.findByPk(ticket.id, {
      include: [{
        model: User,
        attributes: ['id', 'fullName', 'email']
      }]
    });
    
    res.json({ 
      message: 'وضعیت به‌روز شد', 
      ticket: fullTicket 
    });
  } catch (error) {
    console.error('updateStatus error:', error);
    res.status(500).json({ message: 'خطا در تغییر وضعیت' });
  }
};


// =====================================================
// Alias برای سازگاری (اگر جایی getUserTickets صدا زده شود)
// =====================================================
exports.getUserTickets = exports.getTickets;