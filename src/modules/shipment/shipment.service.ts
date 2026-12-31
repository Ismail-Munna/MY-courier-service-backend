import config from "../../config";
import { prisma } from "../../lib/prisma";
import { RequestUser } from "../../middlewares/auth";
import { ICalculatePricePayload, ICreateShipmentPayload, IShipmentFilterOptions, IUpdateShipmentPayload, IUpdateCourierStatusPayload, IVerifyDeliveryOtpPayload } from "./shipment.interface";
import { computeShipmentCost, generateTrackingNumber } from "./shipment.utils";


const calculateShipmentPriceFromDB = async(payload: ICalculatePricePayload)=>{
   
   
   
    const [originHub, destHub] = await Promise.all([
    prisma.hub.findFirst({ where: { id: payload.originHubId, deletedAt: null } }),
    prisma.hub.findFirst({ where: { id: payload.destinationHubId, deletedAt: null } }),
  
]);

   if(!originHub || !destHub){

    throw new Error("Sender Or Recierver is Not Right Or Currently off")
   }

   const isSameZone = originHub.zone.toLowerCase() === destHub.zone.toLowerCase()

   
   return computeShipmentCost({
    weightKg: Number(payload.weightKg),
    lengthCm: Number(payload.lengthCm),
    widthCm: Number(payload.widthCm),
    heightCm: Number(payload.heightCm),
    isSameZone,
    isFragile: payload.isFragile,
  });

}


const createShipmentIntoDB = async(user : RequestUser,payload:ICreateShipmentPayload) =>{
    if (!user || !user.userId) {
        throw new Error("You are not authorized. Please log in to access this resource.");
    }

    const customer = await prisma.customer.findUnique({
        where : {
            userId : user.userId
        }
    })

    if(!customer){
        throw new Error("Customer Profile Not Found");
    }

    const [originHub, destHub] = await Promise.all([
    prisma.hub.findFirst({ where: { id: payload.originHubId, deletedAt: null } }),
    prisma.hub.findFirst({ where: { id: payload.destinationHubId, deletedAt: null } }),
  ]);

  if(!originHub || !destHub){
    throw new Error("Selected Hub Is Wrong")
  
}

const isSameZone = originHub.zone.toLowerCase() === destHub.zone.toLowerCase()



   const priceDetails = computeShipmentCost({
    weightKg : Number(payload.weightKg),
    lengthCm : Number(payload.lengthCm),
    widthCm: Number(payload.widthCm),
    heightCm: Number(payload.heightCm),
    isSameZone,
    isFragile: payload.isFragile,
   })


   const trackingNumber = generateTrackingNumber();

   return await prisma.$transaction(async(tx)=>{
    const shipment = await prisma.shipment.create({
        data : {
            trackingNumber,
            customerId: customer.id,
            originHubId : payload.originHubId,
            destinationHubId: payload.destinationHubId,
            senderName: payload.senderName,
            senderPhone : payload.senderPhone,
            senderAddress:payload.senderAddress,
            receiverName:payload.receiverName,
            receiverPhone:payload.receiverPhone,
            receiverAddress:payload.receiverAddress,
            weightKg:priceDetails.actualWeightKg,
            lengthCm: Number(payload.lengthCm),
            widthCm : Number(payload.widthCm),
            heightCm : Number(payload.heightCm),
            chargeableWeightKg:priceDetails.chargeableWeightKg,
            baseFare : priceDetails.baseFare,
            surcharge : priceDetails.surcharge,
            totalCost:priceDetails.totalCost,
            status:'PAYMENT_PENDING',
            deliveryNotes:payload.deliveryNotes || null

        },
        include: {
        originHub: { select: { name: true, code: true, zone: true } },
        destinationHub: { select: { name: true, code: true, zone: true } },
      },

    });

    await tx.shipmentLog.create({
        data : {
            shipmentId : shipment.id,
            fromStatus : 'ORDER_PLACED',
            toStatus : 'PAYMENT_PENDING',
            performedById :user.userId,
            remarks : 'Parcel Has Been Booked...It Is Waiting For Payment'
        }
    })

    return shipment
   })

}


 const getAllShipmentsFromDB = async(user: RequestUser, filters:IShipmentFilterOptions) =>{
    if (!user || !user.role) {
        throw new Error("You are not authorized. Please log in to access this resource.");
    }

    const page = Number(filters.page) || 1;
    const limit = Number(filters.limit) || 10;
    const skip = (page - 1) * limit;

    const {status,searchTerm,sortBy = 'createdAt',sortOrder='desc'} = filters;


    const andConditions : any[] = [{deletedAt : null}];

    if (user.role === 'CUSTOMER') {
    const customer = await prisma.customer.findUnique({ where: { userId: user.userId } });
    andConditions.push({ customerId: customer?.id || 'NO_ACCESS' });
  } else if (user.role === 'COURIER') {
    andConditions.push({ courierId: user.userId });
  }


  if(status) {
    andConditions.push({status});
  }

  if (searchTerm) {
    andConditions.push({
      OR: [
        { trackingNumber: { contains: searchTerm, mode: 'insensitive' } },
        { receiverPhone: { contains: searchTerm, mode: 'insensitive' } },
        { receiverName: { contains: searchTerm, mode: 'insensitive' } },
      ],
    });
  };

  const whereConditions = { AND: andConditions };

  const [shipments, total] = await Promise.all([
    prisma.shipment.findMany({
      where: whereConditions,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        originHub: { select: { name: true, code: true } },
        destinationHub: { select: { name: true, code: true } },
      },
    }),
    prisma.shipment.count({ where: whereConditions }),
  ]);



  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: shipments,
  };
 }


 const getShipmentByIdFromDB = async(user:RequestUser,shipmentId: string) =>{

    if (!user || !user.role) {
        throw new Error("You are not authorized. Please log in to access this resource.");
    }

    const shipment = await prisma.shipment.findFirst({
      where : {
        OR: [
          { id: shipmentId },
          { trackingNumber: shipmentId },
        ],
        deletedAt:null
      },
      include : {
        originHub:true,
        destinationHub:true,
        customer: { select: { name: true, email: true, alternatePhone: true } },
      statusLogs: {
        orderBy: { createdAt: 'asc' },
        include: { performedBy: { select: { name: true, role: true } } },
      }}
    });

    if(!shipment){
      throw new Error("The Shipment Not Found")
    }

    if (user.role === 'CUSTOMER') {
    const customer = await prisma.customer.findUnique({ where: { userId: user.userId } });
    if (!customer || shipment.customerId !== customer.id) {
      throw new Error('Unauthorized Access');
    }
  }

 return shipment

 }


 const updateShipmentInDB = async(user :RequestUser,shipmentId:string,payload:IUpdateShipmentPayload)=>{

  const shipment = await prisma.shipment.findFirst({
    where : {
      id : shipmentId,
      deletedAt:null
    }
  });

  if(!shipment){
    throw new Error("Shipment Not Found")
  }

  if (user.role === 'CUSTOMER') {
    const customer = await prisma.customer.findUnique({ where: { userId: user.userId } });
    if (!customer || shipment.customerId !== customer.id) {
      throw new Error('UnAuthorized Access');
    }
  }

  if (!['ORDER_PLACED', 'PAYMENT_PENDING', 'PAID'].includes(shipment.status)) {
    throw new Error('Data Cannot Change During The Shipment');
  }

  return await prisma.shipment.update({
    where : {
      id :shipmentId
    },
    data: payload
  })



 }


 const cancelShipmentInDB = async(user :RequestUser,shipmentId:string)=>{
  const shipment = await prisma.shipment.findFirst({
    where : {
      id : shipmentId,
      deletedAt: null
    }
  });

  if(!shipment){
    throw new Error("Shipment Not Found");
  }

  if(user.role === "CUSTOMER"){
    const customer = await prisma.customer.findUnique({
      where : {userId: user.userId}
    });
    if(!customer || shipment.customerId !== customer.id){
      throw new Error("Unauthorized Access")
    }
  }


  if (!['ORDER_PLACED', 'PAYMENT_PENDING', 'PAID'].includes(shipment.status)) {
    throw new Error(`This Parcel Is '${shipment.status}' In Condition, You Cannot Cancel It।`);
  }


  return await prisma.$transaction(async(tx)=>{
    const updated = await tx.shipment.update({
      where : {id :shipmentId},
      data : {status: 'CANCELLED'}
    });

    await tx.shipmentLog.create({
      data : {
        shipmentId,
        fromStatus:shipment.status,
        toStatus: 'CANCELLED',
        performedById:user.userId,
        remarks : 'Customer Cancel The Parcel By His Own'
      }
    });
    return updated
  })
 }



 const softDeleteShipmentInDB = async(user :RequestUser,shipmentId:string)=>{


   const shipment = await prisma.shipment.findFirst({
    where : {
      id : shipmentId,
      deletedAt: null
    }
  });

  if(!shipment){
    throw new Error("Shipment Not Found");
  }

   if (!['ORDER_PLACED', 'PAYMENT_PENDING', 'PAID'].includes(shipment.status)) {
    throw new Error(`This Parcel Is '${shipment.status}' In Condition, You Cannot Cancel It।`);
  }

  await prisma.shipment.update({
    where : {id :shipmentId},
    data : {
      deletedAt: new Date()
    }
  });
  return null

 }


 const assignCourierToShipmentInDB = async(
  adminUser : RequestUser,
  shipmentId:string,
  courierUserId: string
 )=>{

  const shipment = await prisma.shipment.findFirst({
    where : {
      id : shipmentId, deletedAt: null
    },
    include: {
      originHub: true,
      destinationHub: true
    }
  });
  if(!shipment){
    throw new Error("Parcel Not Found");
  }

  if(shipment.status !== "PAID"){
    throw new Error(`Only PAID Parcel Can Be Assigned Properly, Current Status : ${shipment.status}`)
  }

  const courier = await prisma.user.findFirst({
    where : {
      id : courierUserId,
      role:"COURIER",
      status:"ACTIVE",
      deletedAt:null
    },
    include: {courierProfile: true}
  });

  if(!courier || !courier.courierProfile){
    throw new Error("Active Courier Profile Not Found")
  }

  if(!courier.courierProfile.isAvailable){
    throw new Error(`Courier ${courier.name} Is Not In Duty`)
  }

 return await prisma.$transaction(async (tx) => {
  
    const updatedShipment = await tx.shipment.update({
      where: {
        id: shipmentId,
        version: shipment.version, 
      },
      data: {
        courierId: courier.id,
        status: 'PICKUP_ASSIGNED',
        version: { increment: 1 },
      },
      include: {
        courier: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            courierProfile: {
              select: {
                vehicleType: true,
                vehicleNumber: true,
                currentZone: true,
              },
            },
          },
        },
      },
    });


    await tx.courierProfile.update({
      where : {userId : courier.id},
      data: {
        activeDeliveries: {increment : 1}
      }
    });

    await tx.shipmentLog.create({
      data : {
        shipmentId:shipment.id,
        fromStatus:"PAID",
        toStatus: "PICKUP_ASSIGNED",
        performedById: adminUser?.userId || adminUser?.id || courier.id,
        remarks:`Courier has Been Given The Duty Of '${courier.name} By Admin'`

      }
    });

    return updatedShipment

 })



}

const updateCourierStatusInDB = async (
  user: RequestUser,
  shipmentId: string,
  payload: IUpdateCourierStatusPayload
) => {
  const { status: targetStatus, remarks } = payload;
  if (!targetStatus) {
    throw new Error("Target status is required");
  }

  const allowedStatuses = ['PICKED_UP', 'IN_HUB_TRANSIT', 'OUT_FOR_DELIVERY', 'FAILED_DELIVERY'];
  if (!allowedStatuses.includes(targetStatus)) {
    throw new Error(`Invalid status transition. Permitted transitions are: ${allowedStatuses.join(', ')}`);
  }

  const shipment = await prisma.shipment.findFirst({
    where: {
      OR: [{ id: shipmentId }, { trackingNumber: shipmentId }],
      deletedAt: null,
    },
    include: {
      courier: true,
    },
  });

  if (!shipment) {
    throw new Error("Shipment not found");
  }

  // Authorization check: Courier can only update their own assigned shipments
  if (user.role === 'COURIER') {
    if (shipment.courierId !== user.userId) {
      throw new Error("You are not assigned as the courier for this consignment");
    }
  }

  // State machine validation
  const validTransitions: Record<string, string[]> = {
    PICKUP_ASSIGNED: ['PICKED_UP', 'FAILED_DELIVERY'],
    PICKED_UP: ['IN_HUB_TRANSIT', 'OUT_FOR_DELIVERY', 'FAILED_DELIVERY'],
    IN_HUB_TRANSIT: ['OUT_FOR_DELIVERY', 'FAILED_DELIVERY'],
    OUT_FOR_DELIVERY: ['FAILED_DELIVERY'],
  };

  const allowedNext = validTransitions[shipment.status];
  if (!allowedNext || !allowedNext.includes(targetStatus)) {
    throw new Error(
      `Cannot transition consignment from '${shipment.status}' to '${targetStatus}'. Allowed next states: ${(allowedNext || []).join(', ') || 'None'}`
    );
  }

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.shipment.update({
      where: { id: shipment.id },
      data: {
        status: targetStatus as any,
        version: { increment: 1 },
      },
      include: {
        originHub: { select: { name: true, code: true, zone: true } },
        destinationHub: { select: { name: true, code: true, zone: true } },
        courier: { select: { id: true, name: true, phone: true } },
      },
    });

    await tx.shipmentLog.create({
      data: {
        shipmentId: shipment.id,
        fromStatus: shipment.status,
        toStatus: targetStatus as any,
        performedById: user.userId,
        remarks: remarks || `Consignment status updated to ${targetStatus} by ${user.role.toLowerCase()}`,
      },
    });

    return updated;
  });
};

const verifyDeliveryOtpInDB = async (
  user: RequestUser,
  shipmentId: string,
  payload: IVerifyDeliveryOtpPayload
) => {
  const { otp, podSignatureUrl, podImageUrl, remarks } = payload;
  if (!otp || !otp.trim()) {
    throw new Error("6-digit Delivery Handover OTP is required");
  }

  const shipment = await prisma.shipment.findFirst({
    where: {
      OR: [{ id: shipmentId }, { trackingNumber: shipmentId }],
      deletedAt: null,
    },
    include: {
      courier: true,
      customer: true,
    },
  });

  if (!shipment) {
    throw new Error("Shipment not found");
  }

  // Authorization check: Courier can only verify delivery for their assigned consignment
  if (user.role === 'COURIER') {
    if (shipment.courierId !== user.userId) {
      throw new Error("You are not assigned as the courier for this consignment");
    }
  }

  // State check: Must be in OUT_FOR_DELIVERY (or PICKUP_ASSIGNED/PICKED_UP if admin override)
  if (shipment.status !== 'OUT_FOR_DELIVERY') {
    if (user.role === 'ADMIN') {
      if (!['PICKUP_ASSIGNED', 'PICKED_UP', 'IN_HUB_TRANSIT', 'OUT_FOR_DELIVERY'].includes(shipment.status)) {
        throw new Error(`Consignment status is '${shipment.status}'. Only active consignments can be completed.`);
      }
    } else {
      throw new Error(`Consignment must be 'OUT_FOR_DELIVERY' to complete handover. Current status is '${shipment.status}'.`);
    }
  }

  // OTP Verification
  const inputOtp = otp.trim();
  if (!shipment.deliveryOtp || shipment.deliveryOtp !== inputOtp) {
    throw new Error("Invalid Delivery OTP. Please verify the 6-digit code with the recipient.");
  }

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.shipment.update({
      where: { id: shipment.id },
      data: {
        status: 'DELIVERED',
        deliveryOtp: null, // Clear OTP after successful delivery
        podSignatureUrl: podSignatureUrl || shipment.podSignatureUrl,
        podImageUrl: podImageUrl || shipment.podImageUrl,
        version: { increment: 1 },
      },
      include: {
        originHub: { select: { name: true, code: true, zone: true } },
        destinationHub: { select: { name: true, code: true, zone: true } },
        courier: { select: { id: true, name: true, phone: true } },
      },
    });

    // Decrement courier's activeDeliveries count if courier profile exists
    if (shipment.courierId) {
      const courierProfile = await tx.courierProfile.findUnique({
        where: { userId: shipment.courierId },
      });
      if (courierProfile && courierProfile.activeDeliveries > 0) {
        await tx.courierProfile.update({
          where: { userId: shipment.courierId },
          data: { activeDeliveries: { decrement: 1 } },
        });
      }
    }

    // Increment customer totalOrders if customer exists
    if (shipment.customerId) {
      await tx.customer.update({
        where: { id: shipment.customerId },
        data: { totalOrders: { increment: 1 } },
      }).catch(() => {});
    }

    // Record milestone in audit log
    await tx.shipmentLog.create({
      data: {
        shipmentId: shipment.id,
        fromStatus: shipment.status,
        toStatus: 'DELIVERED',
        performedById: user.userId,
        remarks: remarks || 'Delivered to recipient with verified delivery OTP',
      },
    });

    return updated;
  });
};

const getPublicTrackingInfoFromDB = async (trackingIdentifier: string) => {
  if (!trackingIdentifier || !trackingIdentifier.trim()) {
    throw new Error("Tracking number is required");
  }

  const cleanQuery = trackingIdentifier.trim();
  const shipment = await prisma.shipment.findFirst({
    where: {
      OR: [
        { trackingNumber: cleanQuery },
        { id: cleanQuery },
      ],
      deletedAt: null,
    },
    include: {
      originHub: { select: { id: true, name: true, code: true, zone: true, address: true, contactNo: true } },
      destinationHub: { select: { id: true, name: true, code: true, zone: true, address: true, contactNo: true } },
      courier: { select: { id: true, name: true, phone: true, email: true } },
      payments: { where: { status: 'SUCCESS' }, select: { id: true, status: true } },
      statusLogs: {
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          fromStatus: true,
          toStatus: true,
          remarks: true,
          createdAt: true,
        },
      },
    },
  });

  if (!shipment) {
    throw new Error("No consignment found matching tracking number");
  }

  const isPaid = (shipment.payments && shipment.payments.length > 0) || shipment.status === 'PAID' || (shipment.status !== 'ORDER_PLACED' && shipment.status !== 'PAYMENT_PENDING');

  return {
    id: shipment.id,
    trackingNumber: shipment.trackingNumber,
    status: shipment.status,
    paymentStatus: isPaid ? "PAID" : "PAYMENT_PENDING",
    deliveryOtp: shipment.deliveryOtp,
    deliveryNotes: shipment.deliveryNotes,
    senderName: shipment.senderName,
    senderPhone: shipment.senderPhone,
    senderAddress: shipment.senderAddress,
    receiverAddress: shipment.receiverAddress,
    receiverName: shipment.receiverName,
    receiverPhone: shipment.receiverPhone,
    originHub: shipment.originHub,
    destinationHub: shipment.destinationHub,
    courier: shipment.courier,
    courierName: shipment.courier?.name,
    weightKg: shipment.weightKg,
    chargeableWeightKg: shipment.chargeableWeightKg,
    totalCost: shipment.totalCost,
    createdAt: shipment.createdAt,
    updatedAt: shipment.updatedAt,
    statusLogs: shipment.statusLogs,
  };
};

export const shipmentService = {
    calculateShipmentPriceFromDB,
    createShipmentIntoDB,
    getAllShipmentsFromDB,
    getShipmentByIdFromDB,
    updateShipmentInDB,
    cancelShipmentInDB,
    softDeleteShipmentInDB,
    assignCourierToShipmentInDB,
    updateCourierStatusInDB,
    verifyDeliveryOtpInDB,
    getPublicTrackingInfoFromDB
}