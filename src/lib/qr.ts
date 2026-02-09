import QRCode from 'qrcode'
import crypto from 'crypto'

export async function generateQRCode(data: string): Promise<string> {
  try {
    const qrDataUrl = await QRCode.toDataURL(data, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    })
    return qrDataUrl
  } catch (error) {
    console.error('Error generating QR code:', error)
    throw new Error('Failed to generate QR code')
  }
}

export function generateTicketNumber(): string {
  return `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
}

export function generateQRCodeString(ticketId: string, secret: string): string {
  const data = JSON.stringify({
    ticketId,
    secret,
    timestamp: Date.now(),
  })
  return Buffer.from(data).toString('base64')
}

export function validateTicketData(qrString: string): { ticketId: string; secret: string } | null {
  try {
    const decoded = Buffer.from(qrString, 'base64').toString('utf-8')
    const data = JSON.parse(decoded)
    return { ticketId: data.ticketId, secret: data.secret }
  } catch {
    return null
  }
}
