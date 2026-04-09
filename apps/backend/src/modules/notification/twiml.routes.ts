import { Router } from 'express';
import * as twimlController from './twiml.controller';
import * as ivrController from './ivr.controller';

const router = Router();

// Outbound Call Webhooks
router.post('/registration', twimlController.registrationTwiML);
router.post('/registration-response', twimlController.registrationResponse);

router.post('/harvest', twimlController.harvestTwiML);
router.post('/harvest-response', twimlController.harvestResponse);
router.post('/harvest-details', twimlController.harvestDetails);

router.post('/msp-alert', twimlController.mspAlertTwiML);
router.post('/msp-alert-response', twimlController.mspAlertResponse);

router.post('/empty', twimlController.emptyResponse);
router.post('/call-status', twimlController.callStatusHandler);

// Inbound IVR Webhooks
router.post('/inbound', ivrController.inboundWelcome);
router.post('/inbound-menu', ivrController.inboundMenu);

export default router;
