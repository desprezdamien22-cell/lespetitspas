export function getEmailDeliveryDetails(
  realRecipient: string,
  subject: string,
  testRecipient?: string
): { to: string; subject: string } {
  const testAddress = testRecipient?.trim()
  if (!testAddress) return { to: realRecipient, subject }

  return {
    to: testAddress,
    subject: `[Test → ${realRecipient}] ${subject}`,
  }
}
