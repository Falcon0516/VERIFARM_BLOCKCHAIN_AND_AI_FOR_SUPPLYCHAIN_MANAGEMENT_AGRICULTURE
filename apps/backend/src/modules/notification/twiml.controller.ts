import { Request, Response } from 'express';
import { logger } from '../../utils/logger';
import { prisma } from '../../config/database';

// A simple empty TwiML response
export const emptyResponse = (req: Request, res: Response) => {
  res.type('text/xml').send('<Response><Hangup /></Response>');
};

export const registrationTwiML = (req: Request, res: Response) => {
  const twiml = `
    <Response>
      <Gather numDigits="1" action="/api/v1/twiml/registration-response" method="POST">
      </Gather>
    </Response>
  `;
  res.type('text/xml').send(twiml);
};

export const registrationResponse = async (req: Request, res: Response) => {
  const { Digits, CallSid } = req.body;
  if (Digits === '1') {
    // Replay address
    res.type('text/xml').send(`
      <Response>
        <Say language="hi-IN">Kripya Taluk office zaroor aayein.</Say>
        <Hangup />
      </Response>
    `);
  } else if (Digits === '2') {
    logger.info(`Farmer confirmed attendance for call ${CallSid}`);
    // Update db logically based on callSid/metadata hook mappings...
    res.type('text/xml').send(`
      <Response>
        <Say language="hi-IN">Dhanyavad, aapka registration confirm ho gaya hai.</Say>
        <Hangup />
      </Response>
    `);
  } else {
    res.type('text/xml').send('<Response><Hangup /></Response>');
  }
};

export const harvestTwiML = (req: Request, res: Response) => {
  res.type('text/xml').send(`
    <Response>
      <Gather numDigits="1" action="/api/v1/twiml/harvest-response" method="POST">
      </Gather>
    </Response>
  `);
};

export const harvestResponse = async (req: Request, res: Response) => {
  const { Digits } = req.body;
  if (Digits === '1') {
    res.type('text/xml').send(`
      <Response>
        <Say language="hi-IN">Kitne kilo aapki fasal hui hai? Type karein aur star dabayein.</Say>
        <Gather finishOnKey="*" action="/api/v1/twiml/harvest-details" method="POST">
        </Gather>
      </Response>
    `);
  } else {
    res.type('text/xml').send('<Response><Say language="hi-IN">Dhanyavad.</Say><Hangup /></Response>');
  }
};

export const harvestDetails = async (req: Request, res: Response) => {
  const { Digits } = req.body; // Represents Kg declared
  logger.info(`Farmer declared ${Digits} Kg via IVR`);
  res.type('text/xml').send('<Response><Say language="hi-IN">Aapki fasal darj kar li gayi hai. Dhanyavad.</Say><Hangup /></Response>');
};

export const mspAlertTwiML = (req: Request, res: Response) => {
  res.type('text/xml').send(`
    <Response>
      <Gather numDigits="1" action="/api/v1/twiml/msp-alert-response" method="POST">
      </Gather>
    </Response>
  `);
};

export const mspAlertResponse = async (req: Request, res: Response) => {
  const { Digits } = req.body;
  if (Digits === '1') {
    // Connect to officer
    res.type('text/xml').send(`
      <Response>
        <Say language="en-IN">Connecting to Agriculture Officer.</Say>
        <Dial>+9118001112222</Dial>
      </Response>
    `);
  } else if (Digits === '2') {
    res.type('text/xml').send(`
      <Response>
        <Say language="hi-IN">Complaint register ho gayi hai gov. dashboard me.</Say>
        <Hangup />
      </Response>
    `);
  } else {
    res.type('text/xml').send('<Response><Hangup /></Response>');
  }
};

export const callStatusHandler = async (req: Request, res: Response) => {
  const { CallSid, CallStatus } = req.body;
  logger.info(`Call ${CallSid} status updated to: ${CallStatus}`);
  // Webhook response
  res.status(200).send('OK');
};
