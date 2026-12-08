import { Router } from 'express';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';
import uploadRoutes from './upload.routes.js';
import leadRoutes from './lead.routes.js';
import subscriptionPlansRoutes from './subscriptionPlans.routes.js';
import packagesRoutes from './packages.routes.js';
import travelGuideRoutes from './travelGuide.routes.js';
import propertiesRoutes from './properties.routes.js';
import offersRoutes from './offers.routes.js';
import blogsRoutes from './blogs.routes.js';
import paymentsRoutes from './payments.routes.js';
import businessProfilesRoutes from './businessProfiles.routes.js';
import notificationsRoutes from './notifications.routes.js';
import contactInquiriesRoutes from './contactInquiries.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/uploads', uploadRoutes);
router.use('/leads', leadRoutes);
router.use('/subscription-plans', subscriptionPlansRoutes);
router.use('/packages', packagesRoutes);
router.use('/travel-guide', travelGuideRoutes);
router.use('/properties', propertiesRoutes);
router.use('/offers', offersRoutes);
router.use('/blogs', blogsRoutes);
router.use('/payments', paymentsRoutes);
router.use('/business-profiles', businessProfilesRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/contact-inquiries', contactInquiriesRoutes);

export default router;
