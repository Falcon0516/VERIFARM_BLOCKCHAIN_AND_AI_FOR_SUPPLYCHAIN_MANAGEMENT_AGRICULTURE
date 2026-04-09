import { prisma } from '../../config/database';
import { generateCustodyID } from '../../utils/id-generator';
import { logger } from '../../utils/logger';

export class TransportService {

  static async pickup(data: any) {
    const custodyID = generateCustodyID(new Date().getFullYear(), await prisma.custodyRecord.count() + 1);

    const record = await prisma.custodyRecord.create({
      data: {
        custody_id: custodyID,
        token_id: data.tokenID,
        from_entity: data.fromEntity || 'MANDI',
        to_entity: data.toEntity || 'PROCESSOR',
        transporter_id: data.transporterID,
        vehicle_number: data.vehicleNo,
        load_timestamp: new Date(data.loadTimestamp),
        load_gps: data.loadGPS,
        expected_dest_gps: data.expectedDestGPS,
        bags_loaded: data.bagsLoaded,
        status: 'IN_TRANSIT',
      }
    });

    logger.info(`[Blockchain] Emitted TransferToTransporter for ${custodyID}`);

    return { custody_id: custodyID, status: 'IN_TRANSIT' };
  }

  static async uploadVehiclePhoto(data: any, file: any) {
    if (!file) throw new Error('Photo required');
    
    // Fake S3 Upload and IPFS Pin
    const fakeS3Url = `https://saathi-vehicle-photos.s3.ap-south-1.amazonaws.com/${data.custodyID}/${file.originalname}`;
    const fakeIpfsHash = `Qm...${Math.random().toString(36).substring(7)}`;

    await prisma.custodyRecord.update({
      where: { custody_id: data.custodyID },
      data: { vehicle_photo_s3: fakeS3Url, vehicle_photo_ipfs: fakeIpfsHash }
    });

    return { s3_url: fakeS3Url, ipfs_hash: fakeIpfsHash };
  }

  static async deliver(data: any) {
    const record = await prisma.custodyRecord.findUnique({ where: { custody_id: data.custodyID } });
    if (!record) throw new Error('Custody record not found');
    if (record.status !== 'IN_TRANSIT') throw new Error('Already delivered');

    // Mismatches check logic
    let routeDeviation = false;
    let deviationKm = 0.0;
    
    // Very dummy check for testing
    if (record.expected_dest_gps !== data.deliveryGPS) {
      routeDeviation = true;
      deviationKm = 10.5; // Mock calculation
    }

    if (data.bagsDelivered !== record.bags_loaded) {
      logger.warn(`Bags mismatch for ${data.custodyID}: loaded ${record.bags_loaded}, delivered ${data.bagsDelivered}`);
    }

    const updated = await prisma.custodyRecord.update({
      where: { id: record.id },
      data: {
        delivery_gps: data.deliveryGPS,
        delivery_timestamp: new Date(data.deliveryTimestamp),
        bags_delivered: data.bagsDelivered,
        route_deviation: routeDeviation,
        deviation_km: deviationKm,
        status: 'DELIVERED',
      }
    });

    logger.info(`[Blockchain] Emitted RecordDelivery for ${data.custodyID}`);

    return {
      status: 'DELIVERED',
      route_deviation: routeDeviation,
      deviation_km: deviationKm
    };
  }

  static async getCustody(custodyID: string) {
    const record = await prisma.custodyRecord.findUnique({ where: { custody_id: custodyID } });
    if (!record) throw new Error('Custody record not found');
    return record;
  }
}
