const SiteSetting = require('../models/SiteSetting');
const BuddyRequest = require('../models/BuddyRequest');
const Rating = require('../models/Rating');
const TourLeader = require('../models/TourLeader');
const User = require('../models/User');
const Tour = require('../models/Tour');
const Booking = require('../models/Booking');
const { Op } = require('sequelize');

exports.getSetting = async (req,res) => {
 try { const row = await SiteSetting.findByPk(req.params.key); res.json(row ? row.value : {}); }
 catch(e){ console.error(e); res.status(500).json({message:'دریافت تنظیمات ناموفق بود.'}); }
};
exports.saveSetting = async (req,res) => {
 try {
  const key = String(req.params.key || '').trim();
  if (!/^[a-zA-Z0-9_-]{2,120}$/.test(key)) return res.status(400).json({message:'کلید تنظیمات نامعتبر است.'});
  const [row] = await SiteSetting.findOrCreate({where:{key}, defaults:{value:req.body || {}}});
  if (row.value && row.updatedAt && row.createdAt && row.updatedAt.getTime() !== row.createdAt.getTime()) await row.update({value:req.body || {}});
  else await row.update({value:req.body || {}});
  res.json({message:'تنظیمات ذخیره شد.',key,value:row.value});
 } catch(e){ console.error(e); res.status(500).json({message:'ذخیره تنظیمات ناموفق بود.'}); }
};
exports.getAbout = async (_req,res) => {
 try { const row = await SiteSetting.findByPk('about'); res.json(row ? row.value : {title:'به راهینو خوش آمدید',subtitle:'درباره ما',description:'راهینو همراه شما برای کشف مقصدهای تازه است.',image:'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900',features:['راهنمایان حرفه‌ای','پشتیبانی سفر','تورهای متنوع']}); }
 catch(e){ console.error(e); res.status(500).json({message:'دریافت درباره راهینو ناموفق بود.'}); }
};
exports.saveAbout = async (req,res) => {
 try {
  const current = (await SiteSetting.findByPk('about'))?.value || {};
  const value = { ...current, title:String(req.body.title || current.title || '').slice(0,200), subtitle:String(req.body.subtitle || current.subtitle || 'درباره ما').slice(0,200), description:String(req.body.description || current.description || '').slice(0,5000), image:String((req.file && `/uploads/content/${req.file.filename}`) || req.body.image || current.image || '').slice(0,1000), features:Array.isArray(req.body.features) ? req.body.features.slice(0,12).map(x=>String(x).slice(0,200)) : (typeof req.body.features === 'string' ? req.body.features.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,12) : current.features || []) };
  const [row] = await SiteSetting.findOrCreate({where:{key:'about'},defaults:{value}}); await row.update({value}); res.json({message:'بخش درباره راهینو ذخیره شد.',...value});
 } catch(e){ console.error(e); res.status(500).json({message:'ذخیره درباره راهینو ناموفق بود.'}); }
};
exports.createBuddy = async (req,res) => {
 try {
  if (req.user.role !== 'user' || req.user.status !== 'approved') return res.status(403).json({message:'ثبت درخواست برای مسافران تأییدشده امکان‌پذیر است.'});
  const destination=String(req.body.destination||'').trim(), travelDate=String(req.body.travelDate||'').trim();
  if(!destination || !travelDate || Number.isNaN(Date.parse(travelDate)) || Date.parse(travelDate) < Date.now()-86400000) return res.status(400).json({message:'مقصد و تاریخ معتبر سفر الزامی است.'});
  const row=await BuddyRequest.create({userId:req.user.id,userName:req.user.fullName,destination,travelDate,returnDate:req.body.returnDate||null,description:String(req.body.description||'').slice(0,2000)});
  res.status(201).json({message:'درخواست همسفر ثبت شد.',request:row});
 } catch(e){ console.error(e); res.status(500).json({message:'ثبت درخواست همسفر ناموفق بود.'}); }
};
exports.myBuddies = async (req,res) => { try { res.json(await BuddyRequest.findAll({where:{userId:req.user.id},order:[['createdAt','DESC']]})); } catch(e){res.status(500).json({message:'دریافت درخواست‌ها ناموفق بود.'});} };
exports.adminBuddies = async (_req,res) => { try { res.json(await BuddyRequest.findAll({order:[['createdAt','DESC']]})); } catch(e){res.status(500).json({message:'دریافت درخواست‌ها ناموفق بود.'});} };
exports.updateBuddyStatus = async (req,res) => { try { const status=String(req.body.status||''); if(!['approved','rejected','closed','pending'].includes(status)) return res.status(400).json({message:'وضعیت نامعتبر است.'}); const row=await BuddyRequest.findByPk(req.params.id); if(!row)return res.status(404).json({message:'درخواست پیدا نشد.'}); await row.update({status}); res.json(row); } catch(e){res.status(500).json({message:'تغییر وضعیت ناموفق بود.'});} };
exports.publicLeaders = async (_req,res) => {
 try {
  const leaders=await TourLeader.findAll({where:{isApproved:true},attributes:['id','userId','fullName','specialty','bio','successfulTours','currentStatus'],order:[['successfulTours','DESC']],limit:24});
  const ids=leaders.map(x=>x.id); const ratings=ids.length?await Rating.findAll({where:{targetType:'leader',targetId:{[Op.in]:ids}},attributes:['targetId','score']}):[];
  res.json(await Promise.all(leaders.map(async l=>{const a=ratings.filter(r=>r.targetId===l.id);const user=l.userId?await User.findByPk(l.userId,{attributes:['avatar']}):null;return {...l.toJSON(),averageRating:a.length?Number((a.reduce((s,r)=>s+r.score,0)/a.length).toFixed(1)):0,ratingCount:a.length,avatar:user?.avatar||null};})));
 }catch(e){console.error(e);res.status(500).json({message:'دریافت تورلیدرها ناموفق بود.'});}
};
exports.rate = async (req,res) => {
 try {
  if(req.user.role!=='user' || req.user.status!=='approved') return res.status(403).json({message:'ثبت امتیاز فقط برای مسافران تأییدشده مجاز است.'});
  const targetType=String(req.body.targetType||''), targetId=String(req.body.targetId||''), score=Number(req.body.score);
  if(!['tour','leader'].includes(targetType)||!targetId||!Number.isInteger(score)||score<1||score>5) return res.status(400).json({message:'نوع هدف، شناسه و امتیاز ۱ تا ۵ الزامی است.'});
  if(targetType==='tour') {
   const tour=await Tour.findByPk(targetId); if(!tour)return res.status(404).json({message:'تور پیدا نشد.'});
   const booking=await Booking.findOne({where:{userId:req.user.id,tourId:targetId,status:{[Op.in]:['completed','finished']}}});
   if(!booking)return res.status(403).json({message:'برای امتیازدهی به تور باید رزرو تکمیل‌شده داشته باشید.'});
  } else { const leader=await TourLeader.findOne({where:{id:targetId,isApproved:true}}); if(!leader)return res.status(404).json({message:'تورلیدر تأییدشده پیدا نشد.'}); }
  const [rating,created]=await Rating.findOrCreate({where:{userId:req.user.id,targetType,targetId},defaults:{userId:req.user.id,targetType,targetId,score,comment:String(req.body.comment||'').slice(0,1000)}});
  if(!created)return res.status(409).json({message:'برای این مورد قبلاً امتیاز ثبت کرده‌اید.'});
  const aggregate=await Rating.findAll({where:{targetType,targetId},attributes:['score']}); res.status(201).json({message:'امتیاز ثبت شد.',rating,averageRating:Number((aggregate.reduce((s,r)=>s+r.score,0)/aggregate.length).toFixed(1)),ratingCount:aggregate.length});
 } catch(e){ if(e.name==='SequelizeUniqueConstraintError')return res.status(409).json({message:'قبلاً امتیاز ثبت کرده‌اید.'}); console.error(e);res.status(500).json({message:'ثبت امتیاز ناموفق بود.'}); }
};
exports.publicRatings = async (req,res) => { try { const targetType=String(req.query.targetType||''), targetId=String(req.query.targetId||''); if(!['tour','leader'].includes(targetType)||!targetId)return res.status(400).json({message:'پارامترها نامعتبرند.'}); const rows=await Rating.findAll({where:{targetType,targetId},attributes:['score']}); res.json({averageRating:rows.length?Number((rows.reduce((s,r)=>s+r.score,0)/rows.length).toFixed(1)):0,ratingCount:rows.length}); }catch(e){res.status(500).json({message:'دریافت امتیازها ناموفق بود.'});} };
