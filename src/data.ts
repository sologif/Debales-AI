import { Email } from './types';

export const MOCK_EMAILS: Email[] = [
  {
    id: '1',
    sender: 'Sarah Mitchell',
    email: 'sarah.m@gmail.com',
    subject: "Still waiting for my refund — it's been 3 weeks!",
    body: "Hi,\n\nI placed an order on April 10th and returned it on April 14th as per your return policy. It's now been over 3 weeks and I still haven't received my refund of $89.99.\n\nI've contacted support twice already and keep getting told \"it's being processed.\" This is really frustrating. Can someone please escalate this and confirm when I'll get my money back?\n\nOrder #: ORD-2024-88421\n\nThanks,\nSarah Mitchell",
    timestamp: '9:14 AM',
    read: false,
    initials: 'SM',
    color: 'bg-blue-500',
    analysis: {
      category: 'Refund',
      priority: 'High',
      sentiment: 'Frustrated',
      summary: 'Customer is demanding a $89.99 refund that is 3 weeks overdue.',
      confidence: 98,
      suggestedReply: "Subject: Re: Delayed Refund for Order #ORD-2024-88421 - Sarah Mitchell\n\nDear Sarah Mitchell,\n\nThank you for bringing this matter to our attention. I sincerely apologize for the inconvenience you experienced with the delay of your refund for order #ORD-2024-88421.\n\nWe hold ourselves to high standards, and it is clear we did not meet them in this instance. To resolve this, I have escalated this discrepancy to our finance department for immediate processing. You should see this update within 2-3 business days.\n\nWe appreciate your patience and your business.\n\nSincerely,\n\nSupport Representative\nCustomer Success Team\nDeBales AI"
    }
  },
  {
    id: '2',
    sender: 'James Okafor',
    email: 'j.okafor@outlook.com',
    subject: 'Wrong item delivered — need urgent help',
    body: "Hello,\n\nI ordered a Blue Large jacket (Item #JKT-441) but received a Red Medium instead. This was a gift for my son's birthday which is this weekend.\n\nPlease send the correct item urgently or let me know how to expedite the exchange. I don't want to wait the standard 5-7 business days.\n\nOrder #: ORD-2024-91003\n\nJames Okafor",
    timestamp: '8:52 AM',
    read: false,
    initials: 'JO',
    color: 'bg-orange-500',
    analysis: {
      category: 'Order Issue',
      priority: 'High',
      sentiment: 'Urgent',
      summary: 'Incorrect item color and size delivered for a time-sensitive gift.',
      confidence: 96,
      suggestedReply: "Subject: Re: Wrong Item Delivery Exchange - James Okafor\n\nDear James Okafor,\n\nThank you for bringing this matter to our attention. I sincerely apologize for the inconvenience you experienced with receiving the incorrect item for your son's birthday gift.\n\nWe hold ourselves to high standards, and it is clear we did not meet them in this instance. To resolve this, I have initiated an overnight shipment for the correct Blue Large jacket (Item #JKT-441). You should see this update within 24 hours.\n\nWe appreciate your patience and your business.\n\nSincerely,\n\nSupport Representative\nCustomer Success Team\nDeBales AI"
    }
  },
  {
    id: '6',
    sender: 'Elena Rodriguez',
    email: 'elena.rod@gmail.com',
    subject: 'Bulk order inquiry for tech conference',
    body: "Hi,\n\nI am organizing a tech conference next month and we are interested in ordering 200 of your branded wireless chargers as part of the attendee swag bags.\n\nDo you offer special pricing for quantities over 150? Also, what is your typical lead time for custom branding?\n\nLooking forward to hearing from you.\n\nBest,\nElena",
    timestamp: '11:20 AM',
    read: false,
    initials: 'ER',
    color: 'bg-purple-500',
    analysis: {
      category: 'Inquiry',
      priority: 'Medium',
      sentiment: 'Neutral',
      summary: 'Inquiry regarding bulk pricing and lead times for 200 units for a conference.',
      confidence: 99,
      suggestedReply: "Subject: Re: Bulk Order Inquiry Technical Conference - Elena Rodriguez\n\nDear Elena Rodriguez,\n\nThank you for bringing this matter to our attention. I appreciate your interest in our wireless chargers for your upcoming conference.\n\nWe hold ourselves to high standards, and we are happy to assist with your bulk order needs. To resolve this, I have prepared a preliminary quote with a 15% volume discount. You should see this update within our next correspondence.\n\nWe appreciate your patience and your business.\n\nSincerely,\n\nSupport Representative\nCustomer Success Team\nDeBales AI"
    }
  },
  {
    id: '7',
    sender: 'David Chen',
    email: 'd.chen@enterprise.com',
    subject: 'Request for tax-exempt status documentation',
    body: "To whom it may concern,\n\nOur organization is a registered 501(c)(3) non-profit. I established an account yesterday but wasn't able to find where to upload our tax-exempt certificate.\n\nCould you please guide me on how to remove the sales tax from our future orders?\n\nBest regards,\nDavid Chen",
    timestamp: 'May 1',
    read: true,
    initials: 'DC',
    color: 'bg-emerald-500',
    analysis: {
      category: 'Inquiry',
      priority: 'Low',
      sentiment: 'Neutral',
      summary: 'Non-profit customer asking how to apply tax-exempt status to their account.',
      confidence: 95,
      suggestedReply: "Subject: Re: Tax-Exempt Documentation Request - David Chen\n\nDear David Chen,\n\nThank you for bringing this matter to our attention. I appreciate your request to apply tax-exempt status to your non-profit account.\n\nWe hold ourselves to high standards, and we are happy to support your organization. To resolve this, I have provided instructions for uploading your certificate. You should see this update processed within 24 hours of submission.\n\nWe appreciate your patience and your business.\n\nSincerely,\n\nSupport Representative\nCustomer Success Team\nDeBales AI"
    }
  },
  {
    id: '3',
    sender: 'Priya Sharma',
    email: 'priya.sharma@yahoo.com',
    subject: 'Question about international shipping to India',
    body: "Hi there,\n\nI'm looking to place a bulk order (around 50 units) for my boutique in Mumbai. Before I proceed, could you confirm:\n\n1. Do you ship internationally to India?\n2. What are the estimated delivery times?\n3. Are there any import duties or customs charges I should expect?\n4. Do you offer any B2B pricing for bulk orders?\n\nThank you,\nPriya Sharma",
    timestamp: 'Yesterday',
    read: true,
    initials: 'PS',
    color: 'bg-indigo-500',
  },
  {
    id: '4',
    sender: 'Tom Berger',
    email: 'tom.berger@hotmail.com',
    subject: 'Charged twice for same order — please fix ASAP',
    body: "Hi,\n\nI noticed two identical charges of $124.50 on my credit card statement for order #ORD-2024-90112. I only placed one order.\n\nThis is unacceptable. Please refund the duplicate charge immediately and send me written confirmation.\n\nTom Berger",
    timestamp: 'Yesterday',
    read: false,
    initials: 'TB',
    color: 'bg-green-500',
  },
  {
    id: '5',
    sender: 'Lucy Fernandez',
    email: 'lucy.f@protonmail.com',
    subject: 'Feedback: Love your products but packaging needs work',
    body: "Hi team,\n\nI've been a customer for 2 years and love your products. However, I wanted to share some feedback: the last two orders arrived with damaged packaging, and one item had a small scratch.\n\nI know these things happen, but wanted to flag it in case it's a wider logistics issue. Keep up the great work otherwise!\n\nLucy",
    timestamp: 'May 1',
    read: true,
    initials: 'LF',
    color: 'bg-pink-500',
  },
];

export const POTENTIAL_INCOMING_EMAILS: Partial<Email>[] = [
  {
    sender: 'Michael Scott',
    email: 'm.scott@dundermifflin.com',
    subject: 'Request for custom paper-themed merchandise',
    body: "Hi,\n\nWe are looking to expand our office culture and would love to order some of your high-quality hoodies with our 'Dunder Mifflin' logo on the back.\n\nCould you send over a catalog and pricing for 50 units?\n\nBest,\nMichael Scott",
    initials: 'MS',
    color: 'bg-blue-600',
  },
  {
    sender: 'Pam Beesly',
    email: 'pam.b@dundermifflin.com',
    subject: 'Damaged item received in my recent order',
    body: "Hello Support,\n\nI just received my order (#ORD-2024-7721) and unfortunately, one of the ceramic mugs arrived shattered in the box.\n\nCould you please send a replacement? I've attached a photo for your reference.\n\nThank you,\nPam",
    initials: 'PB',
    color: 'bg-pink-400',
  },
  {
    sender: 'Dwight Schrute',
    email: 'dwight.s@schrutefarms.com',
    subject: 'URGENT: Beet harvester attachment missing part',
    body: "This is unacceptable. My recently purchased industrial harvester is missing the flange gasket (Part #X-101).\n\nEvery hour the machine is down is an hour of lost productivity for the farm. I demand you ship this part immediately via the fastest available courier.\n\nDwight Schrute",
    initials: 'DS',
    color: 'bg-orange-600',
  },
];
