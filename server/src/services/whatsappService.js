export const isWhatsAppApiConfigured = () => {
  return Boolean(
    process.env.WHATSAPP_API_ENABLED === 'true' &&
      process.env.WHATSAPP_API_TOKEN &&
      process.env.WHATSAPP_PHONE_NUMBER_ID
  );
};

export const buildWhatsAppClickToChatUrl = (number, message) => {
  const cleanNumber = String(number || process.env.WHATSAPP_DEFAULT_BUSINESS_NUMBER || '918047680306').replace(
    /[^\d]/g,
    ''
  );
  const encoded = encodeURIComponent(message || '');
  return `https://wa.me/${cleanNumber}?text=${encoded}`;
};

export const sendWhatsAppTemplateNotification = async ({ toPhone, templateName = 'enquiry_ack', parameters = [] }) => {
  if (!isWhatsAppApiConfigured()) {
    return {
      sent: false,
      reason: 'WhatsApp Business Platform API not enabled/configured.',
    };
  }

  const endpoint = `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const cleanPhone = String(toPhone).replace(/[^\d]/g, '');

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: cleanPhone,
      type: 'template',
      template: {
        name: templateName,
        language: { code: 'en' },
        components: parameters.length
          ? [
              {
                type: 'body',
                parameters: parameters.map((text) => ({ type: 'text', text: String(text) })),
              },
            ]
          : undefined,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`WhatsApp API failed (${response.status}): ${errText}`);
  }

  return { sent: true, data: await response.json() };
};
