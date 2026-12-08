import { Router } from 'express';
import { authenticateUser, authorizeRoles } from '../../middlewares/auth.middleware.js';
import adminRoutes from './admin.routes.js';
import vendorsRoutes from './vendors.routes.js';
import leadsRoutes from './leads.routes.js';
import subscriptionPlansRoutes from './subscriptionPlans.routes.js';
import subscriptionsRoutes from './subscriptions.routes.js';
import packagesRoutes from './packages.routes.js';
import propertiesRoutes from './properties.routes.js';
import propertyBookingsRoutes from './propertyBookings.routes.js';
import packageBookingsRoutes from './packageBookings.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import offersRoutes from './offers.routes.js';
import blogsRoutes from './blogs.routes.js';
import businessProfilesRoutes from './businessProfiles.routes.js';
import contactInquiriesRoutes from './contactInquiries.routes.js';

const router = Router();

// SUPER_ADMIN can do everything ADMIN can — both roles allowed here.
router.use(authenticateUser, authorizeRoles(['SUPER_ADMIN', 'ADMIN']));

router.use('/', adminRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/offers', offersRoutes);
router.use('/blogs', blogsRoutes);
router.use('/business-profiles', businessProfilesRoutes);
router.use('/contact-inquiries', contactInquiriesRoutes);
router.use('/vendors', vendorsRoutes);
router.use('/leads', leadsRoutes);
router.use('/subscription-plans', subscriptionPlansRoutes);
router.use('/subscriptions', subscriptionsRoutes);
router.use('/packages', packagesRoutes);
router.use('/properties', propertiesRoutes);
router.use('/property-bookings', propertyBookingsRoutes);
router.use('/package-bookings', packageBookingsRoutes);

export default router;
