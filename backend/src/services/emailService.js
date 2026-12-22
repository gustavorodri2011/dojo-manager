const nodemailer = require('nodemailer');
const path = require('path');
const { getDojoConfig, getLogoPath } = require('../config/dojoConfig');

/**
 * Escapa texto para insertarlo de forma segura en la plantilla HTML.
 */
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[char]));

/**
 * Configuración del transportador de email
 */
const createTransporter = () => {
  const config = {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // true para 465, false para otros puertos
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  };

  return nodemailer.createTransport(config);
};

/**
 * Envía email de recordatorio de pago atrasado
 * @param {Object} member - Datos del miembro
 * @param {string} monthYear - Mes/año del pago atrasado
 */
const sendOverduePaymentEmail = async (member, monthYear) => {
  if (!member.email) {
    return;
  }

  const transporter = createTransporter();
  const { name, logoDataUrl } = getDojoConfig();
  const logoPath = getLogoPath();
  const emailName = name.replace(/[\r\n"<>]/g, '').trim();
  const dojoName = escapeHtml(name);
  const brandMark = logoDataUrl
    ? `<img src="cid:dojo-logo" alt="${dojoName}" style="height: 48px; max-width: 120px; object-fit: contain; margin-bottom: 8px;">`
    : '<span style="font-size: 32px;">🥋</span>';
  
  const mailOptions = {
    from: `"🥋 ${emailName}" <${process.env.EMAIL_USER}>`,
    to: member.email,
    subject: `Recordatorio de Pago - ${emailName}`,
    // El logo local se incrusta como imagen CID para que el cliente de correo no necesite una URL pública
    attachments: logoDataUrl && logoPath
      ? [{ filename: path.basename(logoPath), path: logoPath, cid: 'dojo-logo' }]
      : [],
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #1e3a8a, #7c3aed); color: white; padding: 20px; text-align: center;">
          ${brandMark}
          <h1 style="margin: 0; font-size: 24px;">${dojoName}</h1>
          <p style="margin: 10px 0 0 0;">Sistema de Gestión de Cuotas</p>
        </div>
        
        <div style="padding: 30px; background: #f9fafb;">
          <h2 style="color: #1f2937; margin-bottom: 20px;">Hola ${member.firstName},</h2>
          
          <p style="color: #4b5563; line-height: 1.6; margin-bottom: 20px;">
            Esperamos que te encuentres bien. Te escribimos para recordarte que tu cuota mensual 
            correspondiente al período <strong>${monthYear}</strong> aún está pendiente de pago.
          </p>
          
          <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #92400e;">
              <strong>⚠️ Pago Pendiente:</strong> ${monthYear}
            </p>
          </div>
          
          <p style="color: #4b5563; line-height: 1.6; margin-bottom: 20px;">
            Para mantener tu membresía activa y continuar disfrutando de nuestras clases, 
            te pedimos que realices tu pago lo antes posible.
          </p>
          
          <div style="background: white; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="color: #1f2937; margin-top: 0;">Información de tu membresía:</h3>
            <ul style="color: #4b5563; line-height: 1.6;">
              <li><strong>Nombre:</strong> ${member.firstName} ${member.lastName}</li>
              <li><strong>Cinturón:</strong> ${member.belt}</li>
              <li><strong>Fecha de ingreso:</strong> ${new Date(member.joinDate).toLocaleDateString('es-ES')}</li>
            </ul>
          </div>
          
          <p style="color: #4b5563; line-height: 1.6; margin-bottom: 30px;">
            Si ya realizaste el pago, por favor ignora este mensaje. Si tienes alguna pregunta 
            o necesitas asistencia, no dudes en contactarnos.
          </p>
          
          <div style="text-align: center; margin: 30px 0;">
            <p style="color: #6b7280; font-size: 14px;">
              Gracias por ser parte de nuestra comunidad de karate
            </p>
          </div>
        </div>
        
        <div style="background: #374151; color: #9ca3af; padding: 20px; text-align: center; font-size: 12px;">
          <p style="margin: 0;">© 2024 ${dojoName} - Sistema de Gestión de Cuotas</p>
          <p style="margin: 5px 0 0 0;">Este es un mensaje automático, por favor no responder a este email.</p>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Overdue payment email sent. Message ID: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('Error sending overdue payment email:', error.message);
    return false;
  }
};

/**
 * Envía emails masivos a miembros con pagos atrasados
 * @param {Array} overdueMembers - Lista de miembros con pagos atrasados
 * @param {string} monthYear - Mes/año del pago atrasado
 */
const sendBulkOverdueEmails = async (overdueMembers, monthYear) => {
  const results = {
    sent: 0,
    failed: 0,
    noEmail: 0
  };

  for (const member of overdueMembers) {
    if (!member.email) {
      results.noEmail++;
      continue;
    }

    const success = await sendOverduePaymentEmail(member, monthYear);
    if (success) {
      results.sent++;
    } else {
      results.failed++;
    }

    // Pausa entre emails para evitar spam
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return results;
};

/**
 * Prueba la conexión SMTP
 */
const testEmailConnection = async () => {
  try {
    const transporter = createTransporter();
    console.log('Testing SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection successful');
    return true;
  } catch (error) {
    console.error('❌ SMTP connection failed:', error.message);
    return false;
  }
};

module.exports = {
  sendOverduePaymentEmail,
  sendBulkOverdueEmails,
  testEmailConnection
};