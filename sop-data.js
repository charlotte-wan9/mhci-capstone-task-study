export const SOPS = {
  'identify-caller': {
    id: 'identify-caller',
    title: 'Identify Caller',
    taskGroupId: 'security-verification',
    purpose: 'This SOP explains how to determine the identity of any caller.',
    scope: 'Use at the start of every inbound call. Establishes who the caller is before routing to the appropriate security verification SOP.',
    cautions: [
      { type: 'Caution', text: 'Do not access or discuss any policy information before verification is complete.' }
    ],
    procedure: [
      { step: 1, text: "Ask for the caller's full name." },
      { step: 2, text: "Ask the caller how they are related to the policy — are they the named insured or an authorized contact?" },
      { step: 3, text: "If the name and relationship match policy on file, proceed to the appropriate SOP.", navButtons: [
        { type: 'sop', sopId: 'verify-caller-named-insured', label: 'Verify Identity — Named Insured' },
        { type: 'sop', sopId: 'verify-caller-authorized-contact', label: 'Verify Identity — Authorized Contact' }
      ]},
      { step: 4, text: "If the name and relationship does not match policy on file, advise the caller to submit a request through the insured portal and end the call.", navButtons: [
        { type: 'end-call', label: 'End Call' }
      ]}
    ],
    definitions: {
      'Named Insured': 'The business entity listed on the policy declarations page as the primary insured party.',
      'Authorized Contact': 'A person explicitly listed on the policy as permitted to make service requests on behalf of the named insured.'
    }
  },

  'verify-caller-named-insured': {
    id: 'verify-caller-named-insured',
    title: 'Verify caller identity — named insured',
    taskGroupId: 'security-verification',
    purpose: 'This SOP explains how to verify the identity of a caller who is the named insured before accessing or changing policy information.',
    scope: 'Use this SOP at the start of any service call where the caller identifies as the named insured. Do not use this SOP if the caller identifies as an authorized contact — follow the Verify caller identity — authorized contact SOP instead.',
    cautions: [
      { type: 'Caution', text: 'Do not access or discuss any policy information before verification is complete.' }
    ],
    procedure: [
      { step: 1, text: "Ask for the named insured's full legal business name." },
      { step: 2, text: "Ask for the policy number." },
      { step: 3, text: "Ask for the last four digits of the business tax ID." },
      { step: 4, text: "If all three match the policy record, proceed with the call.", navButtons: [
        { type: 'next-task', label: 'Next Task' }
      ]},
      { step: 5, text: "If fewer than three match, repeat the verification request once." },
      { step: 6, text: "If verification fails after two attempts, advise the caller to submit a request through the insured portal." },
      { step: 7, text: "End the call." }
    ],
    definitions: {
      'Named insured': 'The business entity listed on the policy declarations page as the primary insured party.'
    }
  },

  'verify-caller-authorized-contact': {
    id: 'verify-caller-authorized-contact',
    title: 'Verify caller identity — authorized contact',
    taskGroupId: 'security-verification',
    purpose: 'This SOP explains how to verify the identity of a caller who is not the named insured but claims to be an authorized contact on the policy.',
    scope: 'Use this SOP when the caller identifies as someone other than the named insured. Do not use this SOP if the caller identifies as the named insured — follow the Verify caller identity — named insured SOP instead.',
    cautions: [
      { type: 'Caution', text: 'Do not access or discuss policy information before confirming the caller appears on the authorized contacts list.' }
    ],
    procedure: [
      { step: 1, text: "Ask for the caller's full name." },
      { step: 2, text: "Ask for the policy number." },
      { step: 3, text: "Check the authorized contacts list in the policy system." },
      { step: 4, text: "If the caller's name appears on the list, proceed with the call.", navButtons: [
        { type: 'next-task', label: 'Next Task' }
      ]},
      { step: 5, text: "If the caller's name does not appear on the list, advise them they are not authorized to make changes on this policy." },
      { step: 6, text: "If the named insured is available on the call, offer to add the caller as an authorized contact." },
      { step: 7, text: "If the named insured is not available, direct the caller to submit a written request through the insured portal." },
      { step: 8, text: "End the call." }
    ],
    definitions: {
      'Authorized contact': 'A person explicitly listed on the policy as permitted to make service requests on behalf of the named insured.'
    }
  },

  'collect-vehicle-info': {
    id: 'collect-vehicle-info',
    title: 'Collect vehicle information for addition',
    taskGroupId: 'add-vehicle',
    purpose: 'This SOP explains how to collect the required vehicle details from the caller before adding a vehicle to a policy.',
    scope: 'Use this SOP before processing any vehicle addition. Do not use this SOP for vehicle removals.',
    cautions: [
      { type: 'Note', text: 'If the caller cannot provide the VIN during the call, advise them to submit it through the insured portal within 48 hours and follow the Close call — request pending, follow-up required SOP.' }
    ],
    procedure: [
      { step: 1, text: "Ask for the vehicle identification number (VIN)." },
      { step: 2, text: "Ask for the vehicle year, make, and model." },
      { step: 3, text: "Ask whether the garaging address differs from the policy address." },
      { step: 4, text: "If the garaging address differs, collect the full garaging address." },
      { step: 5, text: "Ask for the body type (for example, cargo van, pickup truck, or tractor)." },
      { step: 6, text: "Ask for the gross vehicle weight rating (GVWR) in pounds." },
      { step: 7, text: "Ask for the primary use of the vehicle." },
      { step: 8, text: "Ask whether the vehicle is financed or leased." },
      { step: 9, text: "If the vehicle is financed or leased, ask for the lienholder's full legal name and mailing address." },
      { step: 10, text: "Record all information in the policy system.", navButtons: [
        { type: 'sop', sopId: 'add-vehicle-standard', label: 'Return to Add Vehicle — Standard' }
      ]}
    ],
    definitions: {
      'VIN': 'A 17-character code that uniquely identifies a vehicle.',
      'GVWR': 'The maximum operating weight of a vehicle as specified by the manufacturer, including the vehicle, passengers, and cargo.',
      'Garaging address': 'The primary location where the vehicle is stored overnight when not in use.',
      'Lienholder': 'A financial institution or leasing company that holds a legal claim on a vehicle as security for a loan or lease.'
    }
  },

  'validate-vin': {
    id: 'validate-vin',
    title: 'Validate a VIN',
    taskGroupId: 'add-vehicle',
    purpose: 'This SOP explains how to validate a vehicle identification number (VIN) in the policy system before processing a vehicle addition.',
    scope: 'Use this SOP after collecting vehicle information and before processing a vehicle addition. Do not skip VIN validation for any vehicle addition.',
    cautions: [],
    procedure: [
      { step: 1, text: "Enter the VIN in the policy system." },
      { step: 2, text: "Review the year, make, and model returned by the system." },
      { step: 3, text: "If the decoded information matches what the caller provided, proceed with the vehicle addition.", navButtons: [
        { type: 'sop', sopId: 'add-vehicle-standard', label: 'Return to Add Vehicle — Standard' }
      ]},
      { step: 4, text: "If the decoded information does not match, read the decoded information back to the caller." },
      { step: 5, text: "Ask the caller to confirm which information is correct." },
      { step: 6, text: "If the VIN cannot be decoded, advise the caller to provide the vehicle title or registration." },
      { step: 7, text: "If the caller cannot provide the title or registration on this call, follow the Close call — request pending, follow-up required SOP.", navButtons: [
        { type: 'sop', sopId: 'close-call-pending', label: 'Close Call — Request Pending' }
      ]}
    ],
    definitions: {
      'VIN': 'A 17-character code that uniquely identifies a vehicle.'
    }
  },

  'add-vehicle-standard': {
    id: 'add-vehicle-standard',
    title: 'Add a vehicle — standard',
    taskGroupId: 'add-vehicle',
    purpose: 'This SOP explains how to add a vehicle to an active commercial auto policy with a standard effective date.',
    scope: 'Use this SOP when the caller requests a vehicle addition with an effective date of today or a future date. Do not use this SOP if the vehicle GVWR exceeds 26,000 lbs — follow the Add a vehicle — heavy vehicle SOP. Do not use this SOP if the vehicle is leased — follow the Add a vehicle — leased vehicle SOP. Do not use this SOP if the effective date is in the past — follow the Add a vehicle — retroactive effective date SOP.',
    cautions: [
      { type: 'Caution', text: 'Do not confirm coverage for a vehicle addition until the endorsement is fully processed and a confirmation number has been generated.' }
    ],
    procedure: [
      { step: 1, text: "Follow the Collect vehicle information for addition SOP.", navButtons: [
        { type: 'sop', sopId: 'collect-vehicle-info', label: 'Collect Vehicle Information for Addition' }
      ]},
      { step: 2, text: "Follow the Validate a VIN SOP.", navButtons: [
        { type: 'sop', sopId: 'validate-vin', label: 'Validate a VIN' }
      ]},
      { step: 3, text: "Ask for the desired effective date." },
      { step: 4, text: "Confirm the policy is active and has no open flags in the policy system." },
      { step: 5, text: "If a flag is present, address the flag before proceeding." },
      { step: 6, text: "Process the vehicle addition endorsement in the policy system." },
      { step: 7, text: "Advise the caller of the premium change." },
      { step: 8, text: "If payment is required before the endorsement is confirmed, collect or schedule payment." },
      { step: 9, text: "Follow the Close call — transaction completed SOP.", navButtons: [
        { type: 'sop', sopId: 'close-call-transaction-completed', label: 'Close Call — Transaction Completed' }
      ]}
    ],
    definitions: {
      'Endorsement': 'A written amendment to an insurance policy that modifies the original terms, conditions, or coverage.'
    }
  },

  'add-vehicle-leased': {
    id: 'add-vehicle-leased',
    title: 'Add a vehicle — leased vehicle',
    taskGroupId: 'add-vehicle',
    purpose: 'This SOP explains the additional steps required when adding a leased vehicle to a commercial auto policy.',
    scope: 'Use this SOP instead of the Add a vehicle — standard SOP when the vehicle being added is leased. Do not use this SOP for financed or owned vehicles.',
    cautions: [
      { type: 'Caution', text: 'Do not finalize the endorsement until the leasing company is entered as additional insured and loss payee. An incomplete entry may void lease agreement requirements.' }
    ],
    procedure: [
      { step: 1, text: "Ask for the leasing company's full legal name." },
      { step: 2, text: "Ask for the leasing company's mailing address." },
      { step: 3, text: "Enter the leasing company as an additional insured and loss payee in the policy system." },
      { step: 4, text: "Confirm the entry is saved before continuing." },
      { step: 5, text: "Follow the Add a vehicle — standard SOP to complete the endorsement.", navButtons: [
        { type: 'sop', sopId: 'add-vehicle-standard', label: 'Add Vehicle — Standard' }
      ]}
    ],
    definitions: {
      'Additional insured': 'A person or entity, other than the named insured, covered under the policy for specified purposes.',
      'Loss payee': 'A party with a financial interest in the insured vehicle who is entitled to receive insurance proceeds in the event of a covered loss.'
    }
  },

  'add-vehicle-heavy': {
    id: 'add-vehicle-heavy',
    title: 'Add a vehicle — heavy vehicle (GVWR exceeds 26,000 lbs)',
    taskGroupId: 'add-vehicle',
    purpose: 'This SOP explains how to handle a vehicle addition request when the vehicle\'s gross vehicle weight rating exceeds 26,000 lbs, which requires underwriting review.',
    scope: 'Use this SOP when the GVWR of the vehicle being added exceeds 26,000 lbs. Do not use this SOP for vehicles at or under 26,000 lbs GVWR — follow the Add a vehicle — standard SOP instead.',
    cautions: [
      { type: 'Caution', text: 'Do not process or confirm the vehicle addition before underwriting approval is received.' }
    ],
    procedure: [
      { step: 1, text: "Advise the caller that vehicles with a GVWR exceeding 26,000 lbs require underwriting review before being added." },
      { step: 2, text: "Follow the Collect vehicle information for addition SOP." },
      { step: 3, text: "Follow the Validate a VIN SOP." },
      { step: 4, text: "Open a pending endorsement in the policy system." },
      { step: 5, text: "Submit an underwriting referral in the policy system." },
      { step: 6, text: "Advise the caller that the review will take 24–48 hours." },
      { step: 7, text: "Follow the Close call — request pending, follow-up required SOP.", navButtons: [
        { type: 'sop', sopId: 'close-call-pending', label: 'Close Call — Request Pending' }
      ]}
    ],
    definitions: {
      'GVWR': 'The maximum operating weight of a vehicle as specified by the manufacturer, including the vehicle, passengers, and cargo.',
      'Underwriting referral': 'A request submitted to the underwriting team for review of a policy change that falls outside standard processing authority.'
    }
  },

  'add-vehicle-retroactive': {
    id: 'add-vehicle-retroactive',
    title: 'Add a vehicle — retroactive effective date',
    taskGroupId: 'add-vehicle',
    purpose: 'This SOP explains how to handle a vehicle addition request where the caller asks for an effective date that is in the past.',
    scope: 'Use this SOP only when the caller requests an effective date earlier than today. Do not use this SOP for standard effective dates — follow the Add a vehicle — standard SOP instead.',
    cautions: [
      { type: 'Important', text: "Always document the caller's stated reason for the retroactive date before proceeding or escalating." }
    ],
    procedure: [
      { step: 1, text: "Ask the caller for the reason the retroactive date is needed." },
      { step: 2, text: "Document the reason in the policy system notes." },
      { step: 3, text: "If the retroactive date is within 30 days of today, proceed with the endorsement at Tier 2.", navButtons: [
        { type: 'sop', sopId: 'add-vehicle-standard', label: 'Add Vehicle — Standard' }
      ]},
      { step: 4, text: "If the retroactive date is more than 30 days before today, follow the Close call — escalation or transfer required SOP to transfer to Tier 3.", navButtons: [
        { type: 'sop', sopId: 'close-call-escalation', label: 'Close Call — Escalation or Transfer Required' }
      ]}
    ],
    definitions: {
      'Retroactive effective date': "An endorsement effective date that is earlier than today's processing date."
    }
  },

  'remove-vehicle-standard': {
    id: 'remove-vehicle-standard',
    title: 'Remove a vehicle — standard',
    taskGroupId: 'remove-vehicle',
    purpose: 'This SOP explains how to remove a vehicle from an active commercial auto policy.',
    scope: 'Use this SOP for standard vehicle removal requests. Do not use this SOP if the vehicle has an open claim — follow the Remove a vehicle — open claim on vehicle SOP. Do not use this SOP if the vehicle is the only one on the policy — follow the Remove a vehicle — only vehicle on policy SOP.',
    cautions: [],
    procedure: [
      { step: 1, text: "Ask which vehicle the caller wants to remove." },
      { step: 2, text: "Read back the year, make, model, and last eight digits of the VIN to confirm." },
      { step: 3, text: "Confirm the vehicle has no open claims in the policy system." },
      { step: 4, text: "Confirm the vehicle is not the only scheduled vehicle on the policy." },
      { step: 5, text: "Ask for the desired effective date." },
      { step: 6, text: "If the effective date is in the past, follow the Add a vehicle — retroactive effective date SOP (same rules apply for removals)." },
      { step: 7, text: "Process the vehicle removal endorsement in the policy system." },
      { step: 8, text: "Advise the caller of any return premium credit and the expected timeline for it to appear." },
      { step: 9, text: "Follow the Close call — transaction completed SOP." }
    ],
    definitions: {
      'Return premium': 'The portion of the paid premium refunded to the policyholder when coverage is reduced or cancelled mid-term.',
      'Scheduled vehicle': 'A vehicle explicitly listed on the policy declarations page and covered under the policy terms.'
    }
  },

  'remove-vehicle-open-claim': {
    id: 'remove-vehicle-open-claim',
    title: 'Remove a vehicle — open claim on vehicle',
    taskGroupId: 'remove-vehicle',
    purpose: 'This SOP explains how to handle a vehicle removal request when the vehicle has an open claim.',
    scope: 'Use this SOP when the vehicle the caller wants to remove has an open claim in the policy system. Do not use this SOP for vehicles with no open claims — follow the Remove a vehicle — standard SOP instead.',
    cautions: [
      { type: 'Caution', text: 'Do not process the vehicle removal until the claim is closed or the claims department provides written authorization.' }
    ],
    procedure: [
      { step: 1, text: "Confirm the open claim on the vehicle in the policy system." },
      { step: 2, text: "Advise the caller that a vehicle with an open claim cannot be removed until the claim is closed." },
      { step: 3, text: "Ask if the caller would like to be transferred to the claims department." },
      { step: 4, text: "If the caller agrees, transfer the call to claims." },
      { step: 5, text: "If the caller declines, document the removal request in the policy system notes." },
      { step: 6, text: "Follow the Close call — transaction completed SOP." }
    ],
    definitions: {
      'Open claim': 'A claim that has been filed but not yet fully resolved or closed.'
    }
  },

  'remove-vehicle-only-vehicle': {
    id: 'remove-vehicle-only-vehicle',
    title: 'Remove a vehicle — only vehicle on policy',
    taskGroupId: 'remove-vehicle',
    purpose: 'This SOP explains how to handle a vehicle removal request when the vehicle is the only scheduled vehicle on the policy.',
    scope: 'Use this SOP only when the vehicle the caller wants to remove is the only vehicle on the policy. Removing the only vehicle will render the policy inactive. Do not use this SOP if there are other vehicles on the policy — follow the Remove a vehicle — standard SOP instead.',
    cautions: [
      { type: 'Important', text: 'Do not process the removal before transferring to retention. The retention team must speak with the caller first.' }
    ],
    procedure: [
      { step: 1, text: "Confirm the vehicle is the only scheduled vehicle on the policy." },
      { step: 2, text: "Advise the caller that removing this vehicle will render the policy inactive." },
      { step: 3, text: "Transfer the caller to the retention team before processing the removal." },
      { step: 4, text: "Document the transfer and the caller's request in the policy system notes." }
    ],
    definitions: {
      'Scheduled vehicle': 'A vehicle explicitly listed on the policy declarations page and covered under the policy terms.'
    }
  },

  'add-driver': {
    id: 'add-driver',
    title: 'Add a driver',
    taskGroupId: 'add-driver',
    purpose: 'This SOP explains how to add a driver to an active commercial auto policy.',
    scope: 'Use this SOP when the caller requests to add a driver to the policy. Do not use this SOP for driver removals — follow the Remove a driver SOP instead.',
    cautions: [],
    procedure: [
      { step: 1, text: "Ask for the driver's full legal name." },
      { step: 2, text: "Ask for the driver's date of birth." },
      { step: 3, text: "Ask for the driver's license number and issuing state." },
      { step: 4, text: "Confirm the policy is active and has no open flags in the policy system." },
      { step: 5, text: "If a flag is present, address the flag before proceeding." },
      { step: 6, text: "Ask for the desired effective date." },
      { step: 7, text: "Enter the driver information in the policy system." },
      { step: 8, text: "Process the driver addition endorsement." },
      { step: 9, text: "Advise the caller of any premium change." },
      { step: 10, text: "Follow the Close call — transaction completed SOP.", navButtons: [
        { type: 'sop', sopId: 'close-call-transaction-completed', label: 'Close Call — Transaction Completed' }
      ]}
    ],
    definitions: {}
  },

  'remove-driver': {
    id: 'remove-driver',
    title: 'Remove a driver',
    taskGroupId: 'remove-driver',
    purpose: 'This SOP explains how to remove a driver from an active commercial auto policy.',
    scope: 'Use this SOP when the caller requests to remove a driver from the policy. Do not use this SOP for driver additions — follow the Add a driver SOP instead.',
    cautions: [],
    procedure: [
      { step: 1, text: "Ask which driver the caller wants to remove." },
      { step: 2, text: "Confirm the driver's full name against the policy record." },
      { step: 3, text: "Ask for the desired effective date." },
      { step: 4, text: "Process the driver removal endorsement in the policy system." },
      { step: 5, text: "Advise the caller of any premium change." },
      { step: 6, text: "Follow the Close call — transaction completed SOP." }
    ],
    definitions: {}
  },

  'add-additional-insured': {
    id: 'add-additional-insured',
    title: 'Add an additional insured — standard language',
    taskGroupId: 'add-additional-insured',
    purpose: 'This SOP explains how to add an additional insured to an active commercial auto policy using standard endorsement language.',
    scope: 'Use this SOP when the caller requests to add an additional insured with standard language. Do not use this SOP if the caller requests non-standard additional insured language — escalate to Tier 3.',
    cautions: [
      { type: 'Important', text: 'If the caller requests language that differs from the standard additional insured endorsement, stop and escalate to Tier 3 before proceeding.' }
    ],
    procedure: [
      { step: 1, text: "Ask for the additional insured's full legal name." },
      { step: 2, text: "Ask for the additional insured's mailing address." },
      { step: 3, text: "Ask for the relationship between the additional insured and the named insured (for example, lender, lessor, or general contractor)." },
      { step: 4, text: "Enter the additional insured information in the policy system using standard endorsement language." },
      { step: 5, text: "Process the endorsement." },
      { step: 6, text: "Send the certificate of insurance to both the named insured and the additional insured." },
      { step: 7, text: "Follow the Close call — transaction completed SOP." }
    ],
    definitions: {
      'Additional insured': 'A person or entity, other than the named insured, covered under the policy for specified purposes.',
      'Certificate of insurance': 'A document that summarizes the key terms of an insurance policy and is issued to a third party as evidence of coverage.'
    }
  },

  'update-phone-email': {
    id: 'update-phone-email',
    title: 'Update phone number or email address',
    taskGroupId: 'update-contact-info',
    purpose: 'This SOP explains how to update a phone number or email address on a commercial auto policy.',
    scope: 'Use this SOP for phone number and email address changes only. Do not use this SOP for mailing address changes — follow the appropriate Update mailing address SOP instead.',
    cautions: [
      { type: 'Note', text: 'Updating the policy email address does not update the insured portal login credentials. If the caller also needs portal access updated, direct them to the portal\'s account settings.' }
    ],
    procedure: [
      { step: 1, text: "Ask for the new phone number or email address." },
      { step: 2, text: "Read the new information back to the caller character by character to confirm accuracy." },
      { step: 3, text: "For a phone number, ask whether this replaces the primary number or should be added as an alternate." },
      { step: 4, text: "For an email address, ask whether this should be the primary contact email for policy documents." },
      { step: 5, text: "Update the field in the policy system." },
      { step: 6, text: "Confirm the update is saved by reading the field back from the policy system." },
      { step: 7, text: "Follow the Close call — transaction completed SOP." }
    ],
    definitions: {}
  },

  'update-address-same-state': {
    id: 'update-address-same-state',
    title: 'Update mailing address — same state',
    taskGroupId: 'update-contact-info',
    purpose: 'This SOP explains how to update a mailing address on a commercial auto policy when the new address is in the same state as the current address.',
    scope: 'Use this SOP when the new mailing address is in the same state as the address currently on file. Do not use this SOP if the new address is in a different state — follow the Update mailing address — out of state SOP instead.',
    cautions: [
      { type: 'Important', text: 'Update the mailing address in both the policy system and the billing system. Updating one system only will cause billing statements and policy documents to be sent to different addresses.' },
      { type: 'Note', text: "A mailing address is not the same as a garaging address. If the caller's vehicle storage location is also changing, follow the appropriate vehicle update SOP." }
    ],
    procedure: [
      { step: 1, text: "Ask for the complete new mailing address." },
      { step: 2, text: "Confirm the street, city, state, and ZIP code with the caller." },
      { step: 3, text: "Confirm the new address is in the same state as the current address on file." },
      { step: 4, text: "Run the address validation check in the policy system." },
      { step: 5, text: "If validation fails, read the address back to the caller and ask them to confirm it is correct." },
      { step: 6, text: "Update the mailing address in the policy system." },
      { step: 7, text: "Update the mailing address in the billing system." },
      { step: 8, text: "Send the address change confirmation letter to both the old and new mailing address." },
      { step: 9, text: "Follow the Close call — transaction completed SOP.", navButtons: [
        { type: 'sop', sopId: 'close-call-transaction-completed', label: 'Close Call — Transaction Completed' }
      ]}
    ],
    definitions: {
      'Mailing address': 'The address to which all policy correspondence, billing statements, and legal notices are sent.',
      'Garaging address': 'The primary location where a vehicle is stored overnight when not in use.'
    }
  },

  'update-address-out-of-state': {
    id: 'update-address-out-of-state',
    title: 'Update mailing address — out of state',
    taskGroupId: 'update-contact-info',
    purpose: 'This SOP explains how to handle a mailing address update request when the new address is in a different state than the address currently on file.',
    scope: 'Use this SOP only when the new mailing address is in a different state than the current address. Do not use this SOP if the new address is in the same state — follow the Update mailing address — same state SOP instead.',
    cautions: [
      { type: 'Important', text: 'Do not process an out-of-state address change without Tier 3 authorization. Out-of-state changes may affect premium, coverage eligibility, and state filing requirements.' }
    ],
    procedure: [
      { step: 1, text: "Ask for the complete new mailing address." },
      { step: 2, text: "Confirm the new address is in a different state than the address currently on file." },
      { step: 3, text: "Document the state change and the caller's request in the policy system notes." },
      { step: 4, text: "Follow the Close call — escalation or transfer required SOP to transfer to Tier 3." }
    ],
    definitions: {}
  },

  'billing-inquiry': {
    id: 'billing-inquiry',
    title: 'Respond to a billing inquiry',
    taskGroupId: 'billing-inquiry',
    purpose: 'This SOP explains how to look up and explain a billing charge or account balance to a caller who has a question about their bill.',
    scope: 'Use this SOP when a caller asks about a specific charge, their current balance, or an upcoming payment. Do not use this SOP if the caller believes a charge is incorrect — escalate to Tier 2 for investigation.',
    cautions: [
      { type: 'Note', text: 'The billing system and the policy system may show different balances for up to 24 hours after a payment is applied. If balances differ, advise the caller of the expected sync time.' }
    ],
    procedure: [
      { step: 1, text: "Ask the caller which charge or balance they have a question about." },
      { step: 2, text: "Pull the billing history in the policy system." },
      { step: 3, text: "Identify the charge or balance the caller is asking about." },
      { step: 4, text: "Explain the charge, including the date, amount, and reason it was applied." },
      { step: 5, text: "Ask if the caller has any additional billing questions." },
      { step: 6, text: "If the caller believes the charge is incorrect, escalate to Tier 2." },
      { step: 7, text: "Follow the Close call — transaction completed SOP." }
    ],
    definitions: {}
  },

  'close-call-transaction-completed': {
    id: 'close-call-transaction-completed',
    title: 'Close call — transaction completed',
    taskGroupId: 'close-call',
    purpose: 'This SOP explains how to close a service call after a policy change or information request has been completed.',
    scope: 'Use this SOP at the end of any call where the request was fully resolved. Do not use this SOP if the request requires escalation or remains pending — follow the appropriate Close call SOP instead.',
    cautions: [],
    procedure: [
      { step: 1, text: "Confirm the completed action with the caller by reading back the relevant details." },
      { step: 2, text: "Provide the confirmation number from the policy system." },
      { step: 3, text: "Advise the caller that any updated documents will be sent to the email address on file." },
      { step: 4, text: "Ask if the caller has any additional questions." },
      { step: 5, text: "Document the completed transaction in the policy system call notes." },
      { step: 6, text: "Thank the caller and end the call." }
    ],
    definitions: {}
  },

  'close-call-escalation': {
    id: 'close-call-escalation',
    title: 'Close call — escalation or transfer required',
    taskGroupId: 'close-call',
    purpose: 'This SOP explains how to close a service call when the request must be handled by another representative or department.',
    scope: 'Use this SOP when the caller\'s request exceeds your authorization level or requires a different department. Do not use this SOP if the request was fully resolved — follow the Close call — transaction completed SOP instead.',
    cautions: [],
    procedure: [
      { step: 1, text: "Advise the caller that their request requires review by another representative." },
      { step: 2, text: "Provide the caller with a reference number for the request." },
      { step: 3, text: "Advise the caller of the expected follow-up timeline." },
      { step: 4, text: "Transfer the call or schedule a callback as appropriate." },
      { step: 5, text: "Document the reason for escalation in the policy system call notes." }
    ],
    definitions: {}
  },

  'close-call-pending': {
    id: 'close-call-pending',
    title: 'Close call — request pending, follow-up required',
    taskGroupId: 'close-call',
    purpose: 'This SOP explains how to close a service call when the request cannot be completed during the call and requires follow-up.',
    scope: 'Use this SOP when additional information or action is needed before the request can be completed. Do not use this SOP if the request was fully resolved — follow the Close call — transaction completed SOP instead.',
    cautions: [],
    procedure: [
      { step: 1, text: "Advise the caller that the request cannot be completed on this call." },
      { step: 2, text: "Explain what information or action is still needed." },
      { step: 3, text: "Provide the caller with a reference number." },
      { step: 4, text: "Advise the caller of the expected resolution timeline." },
      { step: 5, text: "Open a pending request in the policy system." },
      { step: 6, text: "Set a follow-up task with the resolution deadline in the policy system." },
      { step: 7, text: "End the call." }
    ],
    definitions: {}
  }
};

export const TASK_GROUPS = {
  'security-verification': {
    id: 'security-verification',
    title: 'Security Verification',
    sopSequence: [
      { established: true, sopId: 'identify-caller' },
      { established: false, label: 'Verify Identity', options: ['verify-caller-named-insured', 'verify-caller-authorized-contact'] }
    ]
  },
  'add-vehicle': {
    id: 'add-vehicle',
    title: 'Add Vehicle',
    sopSequence: [
      { established: true, sopId: 'add-vehicle-standard' },
      { established: true, sopId: 'collect-vehicle-info' },
      { established: true, sopId: 'validate-vin' },
      { established: false, label: 'Add Vehicle — Variants', options: ['add-vehicle-leased', 'add-vehicle-heavy', 'add-vehicle-retroactive'] }
    ]
  },
  'remove-vehicle': {
    id: 'remove-vehicle',
    title: 'Remove Vehicle',
    sopSequence: [
      { established: true, sopId: 'remove-vehicle-standard' },
      { established: false, label: 'Remove Vehicle', options: ['remove-vehicle-open-claim', 'remove-vehicle-only-vehicle'] }
    ]
  },
  'add-driver': {
    id: 'add-driver',
    title: 'Add Driver',
    sopSequence: [
      { established: true, sopId: 'add-driver' }
    ]
  },
  'remove-driver': {
    id: 'remove-driver',
    title: 'Remove Driver',
    sopSequence: [
      { established: true, sopId: 'remove-driver' }
    ]
  },
  'add-additional-insured': {
    id: 'add-additional-insured',
    title: 'Add Additional Insured',
    sopSequence: [
      { established: true, sopId: 'add-additional-insured' }
    ]
  },
  'update-contact-info': {
    id: 'update-contact-info',
    title: 'Update Contact Info',
    sopSequence: [
      { established: true, sopId: 'update-phone-email' },
      { established: false, label: 'Update Address', options: ['update-address-same-state', 'update-address-out-of-state'] }
    ]
  },
  'update-address': {
    id: 'update-address',
    title: 'Update Address',
    sopSequence: [
      { established: true, sopId: 'update-address-same-state' }
    ]
  },
  'billing-inquiry': {
    id: 'billing-inquiry',
    title: 'Billing Inquiry',
    sopSequence: [
      { established: true, sopId: 'billing-inquiry' }
    ]
  },
  'close-call': {
    id: 'close-call',
    title: 'Close Call',
    sopSequence: [
      { established: true, sopId: 'close-call-transaction-completed' },
      { established: false, label: 'Close Call', options: ['close-call-escalation', 'close-call-pending'] }
    ]
  }
};
