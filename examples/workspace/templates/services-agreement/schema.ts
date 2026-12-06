import { ISODate, Party, z } from 'latex-kit';

export const meta = { docIdPrefix: 'SVC', title: 'Services agreement with an e-sign signature page' };

export default z.object({
  effectiveDate: ISODate,
  company: Party,
  contractor: Party,
  services: z.string(),
  monthlyFee: z.number().positive(),
  /** Dates left out print as lines to fill in. */
  schedule: z.object({ startDate: ISODate.optional(), endDate: ISODate.optional() }).default({}),
});
