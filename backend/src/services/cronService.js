const cron = require('node-cron');
const { Op } = require('sequelize');
const Member = require('../models/Member');
const Payment = require('../models/Payment');
const { sendBulkOverdueEmails } = require('./emailService');

/**
 * Encuentra miembros con pagos atrasados
 */
const findOverdueMembers = async () => {
  const monthYear = new Date().toISOString().slice(0, 7); // YYYY-MM
  
  // Buscar miembros activos
  const activeMembers = await Member.findAll({
    where: {
      isActive: true
    }
  });

  const overdueMembers = [];

  for (const member of activeMembers) {
    // Verificar si tiene pago del mes actual
    const hasCurrentPayment = await Payment.findOne({
      where: {
        memberId: member.id,
        monthYear
      }
    });

    if (!hasCurrentPayment) {
      overdueMembers.push({
        ...member.toJSON(),
        overdueMonth: monthYear
      });
    }
  }

  return overdueMembers;
};

/**
 * Tarea programada para enviar alertas de pagos atrasados
 */
const scheduleOverdueAlerts = () => {
  // Ejecutar cada día a las 9:00 AM
  cron.schedule('0 9 * * *', async () => {
    console.log('🔄 Running scheduled overdue payment check...');
    
    try {
      const overdueMembers = await findOverdueMembers();
      
      if (overdueMembers.length === 0) {
        console.log('✅ No overdue payments found');
        return;
      }

      console.log(`📧 Found ${overdueMembers.length} members with overdue payments`);
      
      const monthYear = new Date().toISOString().slice(0, 7); // YYYY-MM
      
      const results = await sendBulkOverdueEmails(overdueMembers, monthYear);
      
      console.log('📊 Email sending results:', {
        sent: results.sent,
        failed: results.failed,
        noEmail: results.noEmail,
        total: overdueMembers.length
      });
      
    } catch (error) {
      console.error('❌ Error in scheduled overdue alerts:', error);
    }
  });

  console.log('⏰ Overdue payment alerts scheduled for 9:00 AM daily');
};

/**
 * Tarea programada para recordatorios semanales (viernes)
 */
const scheduleWeeklyReminders = () => {
  // Ejecutar cada viernes a las 10:00 AM
  cron.schedule('0 10 * * 5', async () => {
    console.log('🔄 Running weekly payment reminder check...');
    
    try {
      const overdueMembers = await findOverdueMembers();
      
      if (overdueMembers.length === 0) {
        console.log('✅ No overdue payments for weekly reminder');
        return;
      }

      console.log(`📧 Sending weekly reminders to ${overdueMembers.length} members`);
      
      const monthYear = new Date().toISOString().slice(0, 7); // YYYY-MM
      
      const results = await sendBulkOverdueEmails(overdueMembers, monthYear);
      
      console.log('📊 Weekly reminder results:', results);
      
    } catch (error) {
      console.error('❌ Error in weekly reminders:', error);
    }
  });

  console.log('⏰ Weekly payment reminders scheduled for Fridays at 10:00 AM');
};

let cronJobsInitialized = false;

/**
 * Inicializa todos los trabajos programados
 */
const initializeCronJobs = () => {
  if (cronJobsInitialized) {
    console.log('ℹ️ Cron jobs already initialized');
    return;
  }
  scheduleOverdueAlerts();
  scheduleWeeklyReminders();
  cronJobsInitialized = true;
  console.log('🚀 All cron jobs initialized successfully');
};

/**
 * Detiene y elimina todos los trabajos programados
 */
const stopAllCronJobs = () => {
  cron.getTasks().forEach(task => task.destroy());
  cronJobsInitialized = false;
  console.log('⏹️ All cron jobs stopped');
};

module.exports = {
  findOverdueMembers,
  scheduleOverdueAlerts,
  scheduleWeeklyReminders,
  initializeCronJobs,
  stopAllCronJobs
};