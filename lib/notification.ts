// lib/notification.ts

import { prisma } from '@/lib/prisma';

export type NotificationType =
  | 'PAYMENT_APPROVAL_NEEDED'
  | 'PAYMENT_APPROVED'
  | 'PAYMENT_REJECTED'
  | 'INVOICE_APPROVAL_NEEDED'
  | 'INVOICE_APPROVED'
  | 'INVOICE_REJECTED'
  | 'RUNDOWN_APPROVAL_NEEDED'
  | 'RUNDOWN_APPROVED'
  | 'RUNDOWN_REJECTED'
  | 'INQUIRY_ASSIGNED'
  | 'LEAD_UPDATED'
  | 'INFO'
  | 'WARNING';

export type PriorityLevel = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface CreateNotificationParams {
  userId: number; // Penerima
  senderId?: number; // Pengirim (optional)
  entityType: string; // 'PAYMENT', 'INVOICE', 'RUNDOWN', dll
  entityId: string; // ID entity
  title: string;
  message: string;
  type: NotificationType;
  priority?: PriorityLevel;
  actionRequired?: boolean;
  actionType?: string;
  actionUrl?: string;
  metadata?: Record<string, any>;
}

export async function createNotification(params: CreateNotificationParams) {
  try {
    const notification = await prisma.notification.create({
      data: {
        id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: params.userId,
        senderId: params.senderId,
        entityType: params.entityType,
        entityId: params.entityId,
        title: params.title,
        message: params.message,
        type: params.type,
        priority: params.priority || 'NORMAL',
        actionRequired: params.actionRequired || false,
        actionType: params.actionType,
        actionUrl: params.actionUrl,
        metadata: params.metadata ? JSON.stringify(params.metadata) : null,
      },
    });

    // Optional: Trigger real-time update (websocket)
    // triggerNotificationUpdate(params.userId);

    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
    throw error;
  }
}

// Helper untuk specific notification types
export const notificationTemplates = {
  paymentApprovalNeeded: (paymentId: string, amount: number, customerName: string) => ({
    title: 'Payment Perlu Verifikasi',
    message: `Payment ${paymentId} sebesar Rp${amount.toLocaleString('id-ID')} dari ${customerName} menunggu verifikasi`,
    type: 'PAYMENT_APPROVAL_NEEDED' as NotificationType,
    priority: 'HIGH' as PriorityLevel,
    actionRequired: true,
    actionType: 'VERIFY',
    actionUrl: `/dashboard/owner/approval-payment/${paymentId}`,
  }),

  invoiceApprovalNeeded: (invoiceId: string, customerName: string, amount: number) => ({
    title: 'Invoice Perlu Approval',
    message: `Invoice ${invoiceId} untuk ${customerName} sebesar Rp${amount.toLocaleString('id-ID')} menunggu approval`,
    type: 'INVOICE_APPROVAL_NEEDED' as NotificationType,
    priority: 'HIGH' as PriorityLevel,
    actionRequired: true,
    actionType: 'APPROVE',
    actionUrl: `/dashboard/owner/approval-invoice/${invoiceId}`,
  }),

  rundownApprovalNeeded: (rundownId: string, title: string, consultantName: string) => ({
    title: 'Rundown Perlu Approval',
    message: `Rundown "${title}" oleh ${consultantName} siap untuk approval`,
    type: 'RUNDOWN_APPROVAL_NEEDED' as NotificationType,
    priority: 'NORMAL' as PriorityLevel,
    actionRequired: true,
    actionType: 'REVIEW',
    actionUrl: `/dashboard/owner/approval-rundown/${rundownId}`,
  }),

  paymentApproved: (paymentId: string, verifierName: string) => ({
    title: 'Payment Telah Diverifikasi',
    message: `Payment ${paymentId} telah diverifikasi oleh ${verifierName}`,
    type: 'PAYMENT_APPROVED' as NotificationType,
    priority: 'NORMAL' as PriorityLevel,
    actionRequired: false,
  }),

  rundownLocked: (rundownId: string, title: string, consultantName: string) => ({
    title: 'Rundown Dikunci untuk Approval',
    message: `Rundown "${title}" oleh ${consultantName} telah dikunci dan siap untuk approval owner`,
    type: 'RUNDOWN_APPROVAL_NEEDED' as NotificationType,
    priority: 'NORMAL' as PriorityLevel,
    actionRequired: true,
    actionType: 'APPROVE',
    actionUrl: `/dashboard/owner/rundown-approval/${rundownId}`,
  }),
};
