import * as leadRepo from '../../repositories/lead.repository.js';
import * as walletRepo from '../../repositories/wallet.repository.js';
import * as marketplaceRepo from '../../repositories/marketplace.repository.js';
import prisma from '../../config/db.js';
import { createNotificationQuietly } from '../notification/index.js';
import { maskEmail, maskPhone } from './_masking.js';

const toTeaserView = (lead, isUnlocked) => {
  if (isUnlocked) {
    return { ...lead, isUnlocked: true };
  }
  return {
    ...lead,
    email: maskEmail(lead.email),
    phone: maskPhone(lead.phone),
    isUnlocked: false,
  };
};

export const browseLeads = async ({ vendorUserId, query }) => {
  // Pass vendorUserId down so the repo can resolve the `excludeUnlocked` filter
  // (it needs the relation NOT-EXISTS subquery to skip leads this vendor owns).
  const { items, total } = await leadRepo.listActiveLeads({
    ...query,
    vendorUserId,
  });

  const unlockedIds = await leadRepo.findVendorAssignmentLeadIds({
    vendorUserId,
    leadIds: items.map((l) => l.id),
  });

  return {
    items: items.map((lead) => toTeaserView(lead, unlockedIds.has(lead.id))),
    total,
    take: query.take,
    skip: query.skip,
  };
};

export const unlockLead = async ({ leadId, vendorUserId }) => {
  // Make sure a wallet row exists before we hit the atomic transaction.
  // Won't grant credits - just ensures the row is there to debit against.
  await walletRepo.ensureWallet(vendorUserId);

  const result = await marketplaceRepo.unlockLeadAtomically({
    leadId,
    vendorUserId,
  });

  // Direct/package inquiries already target one vendor. Notify platform
  // administrators only for purchases from the global lead marketplace.
  if (result.isGlobalLead) {
    try {
      const [vendor, administrators] = await Promise.all([
        prisma.user.findUnique({
          where: { id: vendorUserId },
          select: { firstName: true, lastName: true },
        }),
        prisma.user.findMany({
          where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] }, isActive: true },
          select: { id: true },
        }),
      ]);
      const vendorName = [vendor?.firstName, vendor?.lastName].filter(Boolean).join(' ')
        || vendorUserId;
      const lead = result.assignment.lead;

      for (const administrator of administrators) {
        createNotificationQuietly({
          userId: administrator.id,
          category: 'LEAD',
          type: 'GLOBAL_LEAD_PURCHASED',
          title: 'Global lead purchased',
          message: `${vendorName} purchased the ${lead.destination} lead for ${result.assignment.priceInCreditsPaid} credits.`,
          actionUrl: `/admin/leads/${leadId}`,
          entityType: 'LEAD',
          entityId: leadId,
          metadata: {
            assignmentId: result.assignment.id,
            vendorUserId,
            creditsSpent: result.assignment.priceInCreditsPaid,
            walletBalanceAfter: result.walletBalanceAfter,
            unlockCount: lead.unlockCount,
            maxUnlocks: lead.maxUnlocks,
          },
          eventKey: `global-lead-purchased:${result.assignment.id}:admin:${administrator.id}`,
        });
      }
    } catch (error) {
      // The purchase already committed successfully; notification failure must
      // never roll back or misreport the vendor's wallet/assignment result.
      console.error('[notification] global lead purchase lookup failed:', error?.message ?? error);
    }
  }

  return {
    leadId: result.assignment.leadId,
    assignmentId: result.assignment.id,
    unlockedAt: result.assignment.unlockedAt,
    priceInCreditsPaid: result.assignment.priceInCreditsPaid,
    walletBalanceAfter: result.walletBalanceAfter,
    lead: result.assignment.lead, // FULL contact info - vendor paid for it.
  };
};
