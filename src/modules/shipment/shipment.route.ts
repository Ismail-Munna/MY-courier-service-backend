import { Router } from "express";
import { Role } from "../../lib/prisma";
import { auth } from "../../middlewares/auth";
import { shipmentController } from "./shipment.controller";

const router = Router();


router.post('/calculate-price', shipmentController.calculatePrice)


router.post('/create-shipment', auth(Role.CUSTOMER), shipmentController.createShipment)



router.get('/', auth(Role.ADMIN, Role.CUSTOMER, Role.COURIER), shipmentController.getAllShipments);
router.get('/all', auth(Role.ADMIN, Role.CUSTOMER, Role.COURIER), shipmentController.getAllShipments);
router.get('/my-shipments', auth(Role.ADMIN, Role.CUSTOMER, Role.COURIER), shipmentController.getAllShipments);
router.get('/get-all-shipments', auth(Role.ADMIN, Role.CUSTOMER, Role.COURIER), shipmentController.getAllShipments);

// Public unauthenticated tracking route (must be before /:id)
router.get('/track/:trackingNumber', shipmentController.getPublicTrackingInfo);

router.get(
  "/:id",
  auth(Role.CUSTOMER, Role.ADMIN, Role.COURIER),
  shipmentController.getShipmentById
);

// Courier lifecycle & milestone updates
router.patch(
  '/:id/courier-status',
  auth(Role.COURIER, Role.ADMIN),
  shipmentController.updateCourierStatus
);

// Recipient Delivery Handover OTP Verification & completion
router.post(
  '/:id/verify-delivery-otp',
  auth(Role.COURIER, Role.ADMIN),
  shipmentController.verifyDeliveryOtp
);

router.patch('/:id',auth(Role.CUSTOMER,Role.ADMIN),shipmentController.updateShipment)

router.post('/:id/cancel',auth(Role.CUSTOMER,Role.ADMIN),shipmentController.cancelShipment);

router.delete('/:id',auth(Role.CUSTOMER,Role.ADMIN),shipmentController.deleteShipment)

router.post('/:id/assign-courier', auth(Role.ADMIN), shipmentController.assignCourier);



export const shipmentRoutes = router