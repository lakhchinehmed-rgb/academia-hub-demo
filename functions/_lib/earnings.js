export async function recordConfirmedPayment(env,paymentId) {
  const row=await env.DB.prepare(`
    SELECT p.id AS payment_id,p.amount,p.status,o.id AS order_id,o.researcher_id
    FROM payments p JOIN orders o ON o.id=p.order_id WHERE p.id=? LIMIT 1
  `).bind(paymentId).first();
  if(!row||row.status!=="confirmed"||!row.researcher_id)return false;
  const setting=await env.DB.prepare("SELECT setting_value FROM platform_settings WHERE setting_key='commission_percent'").first();
  const rate=Number(setting?.setting_value ?? 20);
  if(!Number.isFinite(rate)||rate<0||rate>50)throw new Error("Invalid platform commission setting");
  const gross=Number(row.amount);
  const commission=Math.round(gross*rate/100);
  const net=gross-commission;
  await env.DB.prepare(`
    INSERT OR IGNORE INTO provider_earnings(id,payment_id,order_id,provider_id,gross_amount,commission_percent,commission_amount,provider_net_amount,status)
    VALUES(?,?,?,?,?,?,?,?, 'available')
  `).bind(crypto.randomUUID(),row.payment_id,row.order_id,row.researcher_id,gross,rate,commission,net).run();
  return true;
}
