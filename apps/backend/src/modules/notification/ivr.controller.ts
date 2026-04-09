import { Request, Response } from 'express';

export const inboundWelcome = (req: Request, res: Response) => {
  const twiml = `
    <Response>
      <Gather numDigits="1" action="/api/v1/twiml/inbound-menu" method="POST">
        <Say language="kn-IN">Namaskara, VeriFarm ge swagata. Harvest declare agi ondu annu, Payment check agi yeradu annu, Price check agi mooru annu press maadi.</Say>
      </Gather>
    </Response>
  `;
  res.type('text/xml').send(twiml);
};

export const inboundMenu = (req: Request, res: Response) => {
  const { Digits } = req.body;
  let responseXML = '';

  if (Digits === '1') {
    responseXML = `
      <Response>
        <Say language="kn-IN">Nimma fasal detail entry maadi.</Say>
        <Redirect>/api/v1/twiml/harvest</Redirect>
      </Response>
    `;
  } else if (Digits === '2') {
    responseXML = `
      <Response>
        <Say language="kn-IN">Nimma farmer ID enter maadi mathu star press maadi.</Say>
        <Gather finishOnKey="*" action="/api/v1/twiml/inbound-payment" method="POST">
        </Gather>
      </Response>
    `;
  } else if (Digits === '3') {
    responseXML = `
      <Response>
        <Say language="kn-IN">Crop code 1 for Ragi, 2 for Tomato. Press madi.</Say>
        <Gather numDigits="1" action="/api/v1/twiml/inbound-price" method="POST">
        </Gather>
      </Response>
    `;
  } else {
    responseXML = `
      <Response>
        <Say language="kn-IN">Invalid entry. Disconnecting.</Say>
        <Hangup />
      </Response>
    `;
  }

  res.type('text/xml').send(responseXML);
};
