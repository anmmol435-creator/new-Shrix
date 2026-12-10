const twilio = require('twilio');

// Initialize Twilio client only if credentials exist
let client = null;

try {
  console.log('=== TWILIO INIT DEBUG ===');
  console.log('SID length:', process.env.TWILIO_ACCOUNT_SID ? process.env.TWILIO_ACCOUNT_SID.length : 0);
  console.log('TOKEN length:', process.env.TWILIO_AUTH_TOKEN ? process.env.TWILIO_AUTH_TOKEN.length : 0);
  console.log('PHONE:', process.env.TWILIO_PHONE_NUMBER);
  console.log('=========================');
  
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (error) {
  console.error('Failed to initialize Twilio client:', error);
}

/**
 * Sends an SMS using Twilio.
 * If Twilio is not configured, it falls back to a console.log simulation.
 * 
 * @param {string} to - The recipient's phone number
 * @param {string} body - The text message body
 */
const sendSMS = async (to, body) => {
  // If no Twilio config exists, simulate the SMS (Dev mode)
  if (!client || !process.env.TWILIO_PHONE_NUMBER) {
    console.log('\n=============================================');
    console.log(`[SMS SIMULATOR - No Twilio Config Found]`);
    console.log(`To: ${to}`);
    console.log(`Message:\n${body}`);
    console.log('=============================================\n');
    return { success: true, simulated: true };
  }

  try {
    const message = await client.messages.create({
      body: body,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });
    
    console.log(`Successfully sent SMS to ${to}. Message SID: ${message.sid}`);
    return { success: true, sid: message.sid };
  } catch (error) {
    console.error('Error sending real SMS via Twilio:', error);
    // Note: Do not throw error here, so the user can still log in using the devOtp in response 
    // if SMS fails due to unverified numbers in Twilio trial accounts.
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendSMS
};
